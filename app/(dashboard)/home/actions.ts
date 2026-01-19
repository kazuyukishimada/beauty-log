'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

// ログアウト
export async function logout() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()
  if (error) {
    console.error('Logout error:', error)
  }
  redirect('/login')
}

// 保存
export async function saveDailyLog(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const logDate = formData.get('logDate') as string
  const faceConditionScore = formData.get('faceConditionScore')
    ? parseInt(formData.get('faceConditionScore') as string)
    : null
  const hairConditionScore = formData.get('hairConditionScore')
    ? parseInt(formData.get('hairConditionScore') as string)
    : null
  const faceItems = formData.getAll('faceItems') as string[]
  const hairItems = formData.getAll('hairItems') as string[]
  const memo = formData.get('memo') as string

  if (!logDate) {
    return { error: '日付が必要です' }
  }

  // バリデーション
  if (!faceConditionScore) {
    return { error: '肌の状態を選択してください' }
  }
  if (!hairConditionScore) {
    return { error: '髪の状態を選択してください' }
  }

  // 既存レコード確認
  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', user.id)
    .eq('log_date', logDate)
    .single()

  const logData: {
    user_id: string
    log_date: string
    face_condition_score: number | null
    hair_condition_score: number | null
    memo: string | null
    face_items: string[]
    hair_items: string[]
  } = {
    user_id: user.id,
    log_date: logDate,
    face_condition_score: faceConditionScore,
    hair_condition_score: hairConditionScore,
    memo: memo || null,
    face_items: faceItems,
    hair_items: hairItems,
  }

  if (existingLog) {
    // 更新
    const { error } = await supabase
      .from('daily_logs')
      .update(logData)
      .eq('id', existingLog.id)
    if (error) {
      return { error: error.message }
    }
  } else {
    // 新規登録
    const { error } = await supabase.from('daily_logs').insert(logData)
    if (error) {
      return { error: error.message }
    }
  }

  return { success: true }
}

// 日付別データ取得
export async function getDailyLog(logDate: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', user.id)
    .eq('log_date', logDate)
    .single()

  if (error || !data) {
    return null
  }

  // check_logsテーブルから選択された項目を取得
  const { data: checkLogs, error: checkLogsError } = await supabase
    .from('check_logs')
    .select(`
      item_id,
      check_items!inner (
        category
      )
    `)
    .eq('user_id', user.id)
    .eq('log_date', logDate)

  if (checkLogsError) {
    // check_logsの取得エラーは無視して続行
    return {
      ...data,
      checked_items: {
        morning: [],
        evening: [],
      },
    }
  }

  // 朝と夜の項目IDを分ける
  const morningItemIds: string[] = []
  const eveningItemIds: string[] = []

  if (checkLogs) {
    for (const log of checkLogs) {
      // check_itemsはオブジェクトとして返される
      const checkItem = log.check_items as unknown as { category: string } | { category: string }[]
      const item = Array.isArray(checkItem) ? checkItem[0] : checkItem
      
      if (item && item.category === 'morning') {
        morningItemIds.push(log.item_id)
      } else if (item && item.category === 'night') {
        eveningItemIds.push(log.item_id)
      }
    }
  }

  return {
    ...data,
    checked_items: {
      morning: morningItemIds,
      evening: eveningItemIds,
    },
  }
}

// チェック項目取得
export async function getCheckItems(category?: 'morning' | 'night') {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

  let query = supabase
    .from('check_items')
    .select('id, label, category, sort_order')
    .or(`user_id.is.null,user_id.eq.${user.id}`)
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

// 月別データ取得
export async function getDailyLogsByMonth(year: number, month: number) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

  // 月の最初と最後の日を計算
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0).toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('daily_logs')
    .select('log_date')
    .eq('user_id', user.id)
    .gte('log_date', startDate)
    .lte('log_date', endDate)

  if (error || !data) {
    return []
  }

  return data.map((log) => log.log_date)
}

// チェックリスト更新
export async function updateRoutineChecklist(
  logDate: string,
  checkedItemIds: { morning: string[]; evening: string[] }
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  if (!logDate) {
    return { error: '日付が必要です' }
  }

  // 指定日付の既存のcheck_logsを削除（該当ユーザーのみ）
  const { error: deleteError } = await supabase
    .from('check_logs')
    .delete()
    .eq('user_id', user.id)
    .eq('log_date', logDate)

  if (deleteError) {
    return { error: deleteError.message }
  }

  // 新しいcheck_logsレコードを一括挿入
  const logsToInsert: {
    item_id: string
    log_date: string
    user_id: string
  }[] = []

  // 朝の項目
  for (const itemId of checkedItemIds.morning) {
    logsToInsert.push({
      item_id: itemId,
      log_date: logDate,
      user_id: user.id,
    })
  }

  // 夜の項目
  for (const itemId of checkedItemIds.evening) {
    logsToInsert.push({
      item_id: itemId,
      log_date: logDate,
      user_id: user.id,
    })
  }

  if (logsToInsert.length > 0) {
    const { error: insertError } = await supabase
      .from('check_logs')
      .insert(logsToInsert)

    if (insertError) {
      return { error: insertError.message }
    }
  }

  return { success: true }
}

// 本日の達成率取得
export async function getTodayCompletionRate() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  // 本日の日付を取得
  const today = new Date().toISOString().split('T')[0]

  // 朝と夜の項目の総数を取得
  const { data: totalItems, error: totalItemsError, count: totalCount } = await supabase
    .from('check_items')
    .select('id', { count: 'exact', head: true })
    .or(`user_id.is.null,user_id.eq.${user.id}`)
    .in('category', ['morning', 'night'])

  if (totalItemsError) {
    return { error: totalItemsError.message }
  }

  const total = totalCount || 0

  if (total === 0) {
    return { completionRate: 0, checkedCount: 0, totalCount: 0 }
  }

  // 本日のチェック済み項目数を取得
  const { data: checkedLogs, error: checkedLogsError } = await supabase
    .from('check_logs')
    .select('item_id')
    .eq('user_id', user.id)
    .eq('log_date', today)

  if (checkedLogsError) {
    return { error: checkedLogsError.message }
  }

  // 重複を排除してチェック済み項目数を計算
  const checkedItemIds = new Set(checkedLogs?.map((log) => log.item_id) || [])
  const checkedCount = checkedItemIds.size

  // 達成率を計算（0-100%）
  const completionRate = Math.round((checkedCount / total) * 100)

  return {
    completionRate,
    checkedCount,
    totalCount: total,
  }
}
