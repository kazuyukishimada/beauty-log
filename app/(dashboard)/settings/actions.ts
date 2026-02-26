'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

// NOTE:
// このモジュールで扱うチェックリスト項目はすべて `mst_check_items` テーブルをマスタとし、
// `user_check_items` にはそのマスタを「どれを・どの順番で」使うかだけを保存する。
// ユーザーが自由入力で任意のラベルの項目を作成することはできない仕様。

// マスタ項目取得
export async function getCheckItemMasters(category?: 'morning' | 'night') {
  const supabase = await createClient()

  let query = supabase
    .from('mst_check_items')
    .select('id, label, category, sort_order')
    // .eq('is_active', true)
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

// ユーザー選択項目取得
export async function getUserCheckItems(category?: 'morning' | 'night') {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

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
    .eq('user_id', user.id)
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

// ユーザー選択項目保存
export async function saveUserCheckItems(
  items: { master_item_id: string; category: 'morning' | 'night'; sort_order: number }[]
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  // 既存の選択項目を削除
  const { error: deleteError } = await supabase
    .from('user_check_items')
    .delete()
    .eq('user_id', user.id)

  if (deleteError) {
    return { error: deleteError.message }
  }

  // 新しい選択項目を挿入
  if (items.length > 0) {
    const itemsToInsert = items.map((item) => ({
      user_id: user.id,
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

// デフォルト項目取得（新規ユーザー用）
export async function getDefaultCheckItems() {
  const masters = await getCheckItemMasters()
  
  // デフォルトはすべてのマスタ項目を選択
  return masters.map((master, index) => ({
    master_item_id: master.id,
    category: master.category,
    sort_order: master.sort_order,
  }))
}
