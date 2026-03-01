'use server'

import { getCurrentUser } from '@/lib/api/auth'
import {
  getCheckItemMasters as apiGetCheckItemMasters,
  getUserCheckItems as apiGetUserCheckItems,
  saveUserCheckItems as apiSaveUserCheckItems,
  getDefaultCheckItems as apiGetDefaultCheckItems,
} from '@/lib/api/check-items'

// NOTE:
// このモジュールで扱うチェックリスト項目はすべて `mst_check_items` テーブルをマスタとし、
// `user_check_items` にはそのマスタを「どれを・どの順番で」使うかだけを保存する。
// ユーザーが自由入力で任意のラベルの項目を作成することはできない仕様。

// マスタ項目取得
export async function getCheckItemMasters(category?: 'morning' | 'night') {
  return apiGetCheckItemMasters(category)
}

// ユーザー選択項目取得
export async function getUserCheckItems(category?: 'morning' | 'night') {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetUserCheckItems(user.id, category)
}

// ユーザー選択項目保存
export async function saveUserCheckItems(
  items: { master_item_id: string; category: 'morning' | 'night'; sort_order: number }[]
) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiSaveUserCheckItems(user.id, items)
}

// デフォルト項目取得（新規ユーザー用）
export async function getDefaultCheckItems() {
  return apiGetDefaultCheckItems()
}
