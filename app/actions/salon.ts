'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import { enforceLimit } from '@/lib/repositories/entitlement'
import {
  createSalon as apiCreate,
  getSalons as apiGetAll,
  updateSalon as apiUpdate,
  deleteSalon as apiDelete,
} from '@/lib/repositories/salon'

export async function createSalon(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  // 無料プランの件数上限チェック（サーバー側で強制）
  const limit = await enforceLimit('salons')
  if (!limit.ok) return { error: limit.error }

  const name = formData.get('name') as string
  const category = formData.get('category') as string
  const phone = formData.get('phone') as string | null
  const address = formData.get('address') as string | null
  const url = formData.get('url') as string | null
  const memo = formData.get('memo') as string | null

  if (!name || !category) {
    return { error: 'サロン名・カテゴリは必須です' }
  }

  return apiCreate(user.id, {
    name,
    category,
    phone: phone || null,
    address: address || null,
    url: url || null,
    memo: memo || null,
  })
}

export async function getSalons() {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetAll(user.id)
}

export async function updateSalon(salonId: string, formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const name = formData.get('name') as string
  const category = formData.get('category') as string
  const phone = formData.get('phone') as string | null
  const address = formData.get('address') as string | null
  const url = formData.get('url') as string | null
  const memo = formData.get('memo') as string | null

  if (!name || !category) {
    return { error: 'サロン名・カテゴリは必須です' }
  }

  return apiUpdate(user.id, salonId, {
    name,
    category,
    phone: phone || null,
    address: address || null,
    url: url || null,
    memo: memo || null,
  })
}

export async function deleteSalon(salonId: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiDelete(user.id, salonId)
}
