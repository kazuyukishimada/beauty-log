'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import { enforceLimit, requireFeature } from '@/lib/repositories/entitlement'
import {
  createCosmeticProduct as apiCreate,
  getCosmeticProducts as apiGetAll,
  getCosmeticProduct as apiGetOne,
  updateCosmeticProduct as apiUpdate,
  deleteCosmeticProduct as apiDelete,
  setDailyLogProducts as apiSetDailyLogProducts,
  getDailyLogProducts as apiGetDailyLogProducts,
  getProductCorrelation as apiGetCorrelation,
} from '@/lib/repositories/cosmetic-product'
import type { CosmeticCategory, UsedFor, DailyLogProductInput } from '@/types/cosmetic-product'

// ─── 製品 CRUD ────────────────────────────────────────────────

export async function createCosmeticProduct(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) return { error: '認証が必要です' }

  // 無料プランの件数上限チェック（サーバー側で強制）
  const limit = await enforceLimit('cosmetics')
  if (!limit.ok) return { error: limit.error }

  const name = formData.get('name') as string
  const brand = formData.get('brand') as string | null
  const category = formData.get('category') as CosmeticCategory
  const ingredients = formData.get('ingredients') as string | null
  const purchaseDate = formData.get('purchaseDate') as string | null
  const openedDate = formData.get('openedDate') as string | null
  const expiryDate = formData.get('expiryDate') as string | null
  const remainingAmountStr = formData.get('remainingAmount') as string | null
  const priceStr = formData.get('price') as string | null
  const ratingStr = formData.get('rating') as string | null
  const memo = formData.get('memo') as string | null
  const isActiveStr = formData.get('isActive') as string | null

  if (!name) return { error: '製品名は必須です' }
  if (!category) return { error: 'カテゴリは必須です' }

  const remainingAmount = remainingAmountStr ? parseInt(remainingAmountStr, 10) : null
  if (remainingAmount !== null && (isNaN(remainingAmount) || remainingAmount < 0 || remainingAmount > 100)) {
    return { error: '残量は0〜100で入力してください' }
  }

  const price = priceStr ? parseInt(priceStr, 10) : null
  if (price !== null && (isNaN(price) || price < 0)) {
    return { error: '価格は0以上で入力してください' }
  }

  const rating = ratingStr ? parseInt(ratingStr, 10) : null
  if (rating !== null && (isNaN(rating) || rating < 1 || rating > 5)) {
    return { error: '評価は1〜5で入力してください' }
  }

  return apiCreate(user.id, {
    name,
    brand: brand || null,
    category,
    ingredients: ingredients || null,
    purchase_date: purchaseDate || null,
    opened_date: openedDate || null,
    expiry_date: expiryDate || null,
    remaining_amount: remainingAmount,
    price,
    rating,
    memo: memo || null,
    is_active: isActiveStr !== 'false',
  })
}

export async function getCosmeticProducts(activeOnly = false) {
  const user = await getCurrentUser()
  if (!user) return []
  return apiGetAll(user.id, activeOnly)
}

export async function getCosmeticProduct(productId: string) {
  const user = await getCurrentUser()
  if (!user) return null
  return apiGetOne(user.id, productId)
}

export async function updateCosmeticProduct(productId: string, formData: FormData) {
  const user = await getCurrentUser()
  if (!user) return { error: '認証が必要です' }

  const name = formData.get('name') as string | null
  const brand = formData.get('brand') as string | null
  const category = formData.get('category') as CosmeticCategory | null
  const ingredients = formData.get('ingredients') as string | null
  const purchaseDate = formData.get('purchaseDate') as string | null
  const openedDate = formData.get('openedDate') as string | null
  const expiryDate = formData.get('expiryDate') as string | null
  const remainingAmountStr = formData.get('remainingAmount') as string | null
  const priceStr = formData.get('price') as string | null
  const ratingStr = formData.get('rating') as string | null
  const memo = formData.get('memo') as string | null
  const isActiveStr = formData.get('isActive') as string | null

  const updates: Record<string, unknown> = {}
  if (name !== null) updates.name = name
  if (brand !== null) updates.brand = brand || null
  if (category !== null) updates.category = category
  if (ingredients !== null) updates.ingredients = ingredients || null
  if (purchaseDate !== null) updates.purchase_date = purchaseDate || null
  if (openedDate !== null) updates.opened_date = openedDate || null
  if (expiryDate !== null) updates.expiry_date = expiryDate || null
  if (remainingAmountStr !== null) updates.remaining_amount = remainingAmountStr ? parseInt(remainingAmountStr, 10) : null
  if (priceStr !== null) updates.price = priceStr ? parseInt(priceStr, 10) : null
  if (ratingStr !== null) updates.rating = ratingStr ? parseInt(ratingStr, 10) : null
  if (memo !== null) updates.memo = memo || null
  if (isActiveStr !== null) updates.is_active = isActiveStr !== 'false'

  return apiUpdate(user.id, productId, updates)
}

export async function deleteCosmeticProduct(productId: string) {
  const user = await getCurrentUser()
  if (!user) return { error: '認証が必要です' }
  return apiDelete(user.id, productId)
}

// ─── デイリーログ × 製品 紐づけ ─────────────────────────────

export async function setDailyLogProducts(
  dailyLogId: string,
  products: { productId: string; usedFor: UsedFor }[]
) {
  const user = await getCurrentUser()
  if (!user) return { error: '認証が必要です' }

  const inputs: DailyLogProductInput[] = products.map((p) => ({
    daily_log_id: dailyLogId,
    user_id: user.id,
    product_id: p.productId,
    used_for: p.usedFor,
  }))

  return apiSetDailyLogProducts(user.id, dailyLogId, inputs)
}

export async function getDailyLogProducts(dailyLogId: string) {
  const user = await getCurrentUser()
  if (!user) return []
  return apiGetDailyLogProducts(dailyLogId)
}

/**
 * 日付からログIDを引いて製品紐づけを保存（デイリーログフォームから呼ぶ）
 */
export async function saveDailyLogProductsByDate(
  logDate: string,
  products: { productId: string; usedFor: UsedFor }[]
) {
  const user = await getCurrentUser()
  if (!user) return { error: '認証が必要です' }

  // 日付からログIDを取得
  const { getDailyLog } = await import('@/lib/repositories/daily-log')
  const log = await getDailyLog(user.id, logDate)
  if (!log) return { error: 'ログが見つかりません' }

  const inputs: DailyLogProductInput[] = products.map((p) => ({
    daily_log_id: log.id,
    user_id: user.id,
    product_id: p.productId,
    used_for: p.usedFor,
  }))

  return apiSetDailyLogProducts(user.id, log.id, inputs)
}

/**
 * 日付からログIDを引いて製品紐づけを取得（デイリーログフォームから呼ぶ）
 */
export async function getDailyLogProductsByDate(logDate: string) {
  const user = await getCurrentUser()
  if (!user) return []

  const { getDailyLog } = await import('@/lib/repositories/daily-log')
  const log = await getDailyLog(user.id, logDate)
  if (!log) return []

  return apiGetDailyLogProducts(log.id)
}

// ─── 相関分析 ─────────────────────────────────────────────────

export async function getProductCorrelation(productId: string) {
  // 相関分析は有料プラン限定（サーバー側で強制）
  const gate = await requireFeature('correlation')
  if (!gate.ok) return null
  return apiGetCorrelation(gate.userId, productId)
}
