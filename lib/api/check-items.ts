import { createClient } from '@/lib/supabase/server'

export interface CheckItemMaster {
  id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

export interface UserCheckItem {
  id: string
  master_item_id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

/**
 * マスタ項目取得
 */
export async function getCheckItemMasters(category?: 'morning' | 'night'): Promise<CheckItemMaster[]> {
  const supabase = await createClient()

  let query = supabase
    .from('mst_check_items')
    .select('id, label, category, sort_order')
    .order('sort_order', { ascending: true })

  if (category) {
    query = query.eq('category', category)
  }

  const { data, error } = await query

  if (error || !data) {
    return []
  }

  return data.map((item) => ({
    id: item.id,
    label: item.label,
    category: item.category as 'morning' | 'night',
    sort_order: item.sort_order,
  }))
}

/**
 * ユーザー選択項目取得
 */
export async function getUserCheckItems(
  userId: string,
  category?: 'morning' | 'night'
): Promise<UserCheckItem[]> {
  const supabase = await createClient()

  let query = supabase
    .from('user_check_items')
    .select(`
      id,
      master_item_id,
      category,
      sort_order,
      mst_check_items!inner (
        id,
        label
      )
    `)
    .eq('user_id', userId)
    .order('sort_order', { ascending: true })

  if (category) {
    query = query.eq('category', category)
  }

  const { data, error } = await query

  if (error || !data) {
    return []
  }

  return data.map((item) => {
    const master = item.mst_check_items as unknown as { id: string; label: string } | { id: string; label: string }[]
    const masterItem = Array.isArray(master) ? master[0] : master

    return {
      id: item.id,
      master_item_id: item.master_item_id,
      label: masterItem?.label || '',
      category: item.category as 'morning' | 'night',
      sort_order: item.sort_order,
    }
  })
}

/**
 * ユーザー選択項目保存
 */
export async function saveUserCheckItems(
  userId: string,
  items: { master_item_id: string; category: 'morning' | 'night'; sort_order: number }[]
) {
  const supabase = await createClient()

  // 既存の選択項目を削除
  const { error: deleteError } = await supabase
    .from('user_check_items')
    .delete()
    .eq('user_id', userId)

  if (deleteError) {
    return { error: deleteError.message }
  }

  // 新しい選択項目を挿入
  if (items.length > 0) {
    const itemsToInsert = items.map((item) => ({
      user_id: userId,
      master_item_id: item.master_item_id,
      category: item.category,
      sort_order: item.sort_order,
    }))

    const { error: insertError } = await supabase
      .from('user_check_items')
      .insert(itemsToInsert)

    if (insertError) {
      return { error: insertError.message }
    }
  }

  return { success: true }
}

/**
 * デフォルト項目取得（新規ユーザー用）
 */
export async function getDefaultCheckItems() {
  const masters = await getCheckItemMasters()

  // デフォルトはすべてのマスタ項目を選択
  return masters.map((master) => ({
    master_item_id: master.id,
    category: master.category,
    sort_order: master.sort_order,
  }))
}
