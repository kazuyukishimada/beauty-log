import { createClient } from '@/lib/supabase/server'
import type {
  CosmeticProduct,
  CosmeticProductInput,
  DailyLogProduct,
  DailyLogProductInput,
} from '@/types/cosmetic-product'

// ─── 製品 CRUD ────────────────────────────────────────────────

export async function createCosmeticProduct(
  userId: string,
  input: CosmeticProductInput
): Promise<{ success: true; data: CosmeticProduct } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('cosmetic_products')
    .insert({
      user_id: userId,
      name: input.name,
      brand: input.brand ?? null,
      category: input.category,
      ingredients: input.ingredients ?? null,
      purchase_date: input.purchase_date ?? null,
      opened_date: input.opened_date ?? null,
      expiry_date: input.expiry_date ?? null,
      remaining_amount: input.remaining_amount ?? null,
      price: input.price ?? null,
      rating: input.rating ?? null,
      memo: input.memo ?? null,
      is_active: input.is_active ?? true,
    })
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '保存に失敗しました' }
  }

  return { success: true, data: data as CosmeticProduct }
}

export async function getCosmeticProducts(
  userId: string,
  activeOnly = false
): Promise<CosmeticProduct[]> {
  const supabase = await createClient()

  let query = supabase
    .from('cosmetic_products')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (activeOnly) {
    query = query.eq('is_active', true)
  }

  const { data, error } = await query

  if (error || !data) return []
  return data as CosmeticProduct[]
}

export async function getCosmeticProduct(
  userId: string,
  productId: string
): Promise<CosmeticProduct | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('cosmetic_products')
    .select('*')
    .eq('id', productId)
    .eq('user_id', userId)
    .single()

  if (error || !data) return null
  return data as CosmeticProduct
}

export async function updateCosmeticProduct(
  userId: string,
  productId: string,
  input: Partial<CosmeticProductInput>
): Promise<{ success: true; data: CosmeticProduct } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('cosmetic_products')
    .update(input)
    .eq('id', productId)
    .eq('user_id', userId)
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '更新に失敗しました' }
  }

  return { success: true, data: data as CosmeticProduct }
}

export async function deleteCosmeticProduct(
  userId: string,
  productId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('cosmetic_products')
    .delete()
    .eq('id', productId)
    .eq('user_id', userId)

  if (error) return { error: error.message }
  return { success: true }
}

// ─── デイリーログ × 製品 紐づけ ─────────────────────────────

export async function setDailyLogProducts(
  userId: string,
  dailyLogId: string,
  inputs: DailyLogProductInput[]
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  // 既存紐づけを全削除してから再挿入（upsert相当）
  const { error: deleteError } = await supabase
    .from('daily_log_products')
    .delete()
    .eq('daily_log_id', dailyLogId)

  if (deleteError) return { error: deleteError.message }

  if (inputs.length === 0) return { success: true }

  const { error: insertError } = await supabase
    .from('daily_log_products')
    .insert(inputs.map((i) => ({ ...i, user_id: userId })))

  if (insertError) return { error: insertError.message }

  return { success: true }
}

export async function getDailyLogProducts(
  dailyLogId: string
): Promise<DailyLogProduct[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('daily_log_products')
    .select('*, product:cosmetic_products(*)')
    .eq('daily_log_id', dailyLogId)

  if (error || !data) return []
  return data as DailyLogProduct[]
}

/**
 * 製品ごとの肌スコア相関データを取得（相関分析用）
 * 指定製品を使用した日の肌スコアの平均と未使用日との比較
 */
export async function getProductCorrelation(
  userId: string,
  productId: string
): Promise<{
  productName: string
  withProductAvgFace: number | null
  withProductAvgHair: number | null
  withProductCount: number
  withoutProductAvgFace: number | null
  withoutProductAvgHair: number | null
  withoutProductCount: number
} | null> {
  const supabase = await createClient()

  // 製品情報取得
  const product = await getCosmeticProduct(userId, productId)
  if (!product) return null

  // 使用日のログIDを取得
  const { data: usedLogs } = await supabase
    .from('daily_log_products')
    .select('daily_log_id')
    .eq('product_id', productId)

  const usedLogIds = usedLogs?.map((l) => l.daily_log_id) ?? []

  // 使用日のスコア平均
  const { data: withData } = usedLogIds.length > 0
    ? await supabase
        .from('daily_logs')
        .select('face_condition_score, hair_condition_score')
        .eq('user_id', userId)
        .in('id', usedLogIds)
    : { data: [] }

  // 未使用日のスコア平均
  const { data: withoutData } = usedLogIds.length > 0
    ? await supabase
        .from('daily_logs')
        .select('face_condition_score, hair_condition_score')
        .eq('user_id', userId)
        .not('id', 'in', `(${usedLogIds.join(',')})`)
    : await supabase
        .from('daily_logs')
        .select('face_condition_score, hair_condition_score')
        .eq('user_id', userId)

  const avg = (arr: (number | null)[]) => {
    const valid = arr.filter((v): v is number => v !== null)
    return valid.length > 0 ? valid.reduce((a, b) => a + b, 0) / valid.length : null
  }

  return {
    productName: product.name,
    withProductAvgFace: avg((withData ?? []).map((d) => d.face_condition_score)),
    withProductAvgHair: avg((withData ?? []).map((d) => d.hair_condition_score)),
    withProductCount: withData?.length ?? 0,
    withoutProductAvgFace: avg((withoutData ?? []).map((d) => d.face_condition_score)),
    withoutProductAvgHair: avg((withoutData ?? []).map((d) => d.hair_condition_score)),
    withoutProductCount: withoutData?.length ?? 0,
  }
}
