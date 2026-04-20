import { createClient } from '@/lib/supabase/server'
import type { Allergen, UserAllergen } from '@/types/allergen'

/**
 * アレルゲンマスタ全件取得
 */
export async function getAllergenMasters(): Promise<Allergen[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('mst_allergens')
    .select('id, name, category, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error || !data) {
    return []
  }

  return data.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category as Allergen['category'],
    sort_order: item.sort_order,
  }))
}

/**
 * ユーザーのアレルゲン設定取得
 */
export async function getUserAllergens(userId: string): Promise<UserAllergen[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('user_allergens')
    .select(`
      id,
      allergen_id,
      mst_allergens!inner (
        id,
        name,
        category
      )
    `)
    .eq('user_id', userId)

  if (error || !data) {
    return []
  }

  return data.map((item) => {
    const allergen = item.mst_allergens as unknown as { id: string; name: string; category: string } | { id: string; name: string; category: string }[]
    const allergenItem = Array.isArray(allergen) ? allergen[0] : allergen

    return {
      id: item.id,
      allergen_id: item.allergen_id,
      name: allergenItem?.name || '',
      category: allergenItem?.category as UserAllergen['category'],
    }
  })
}

/**
 * ユーザーのアレルゲン設定を保存（全置換）
 */
export async function saveUserAllergens(
  userId: string,
  allergenIds: string[]
) {
  const supabase = await createClient()

  // 既存の設定を削除
  const { error: deleteError } = await supabase
    .from('user_allergens')
    .delete()
    .eq('user_id', userId)

  if (deleteError) {
    return { error: deleteError.message }
  }

  // 新しい設定を挿入
  if (allergenIds.length > 0) {
    const itemsToInsert = allergenIds.map((allergenId) => ({
      user_id: userId,
      allergen_id: allergenId,
    }))

    const { error: insertError } = await supabase
      .from('user_allergens')
      .insert(itemsToInsert)

    if (insertError) {
      return { error: insertError.message }
    }
  }

  return { success: true }
}
