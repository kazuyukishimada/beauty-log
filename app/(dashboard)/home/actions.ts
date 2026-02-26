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

// デイリーログ保存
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

  return data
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

// ユーザー選択項目取得（settingsと共通のロジック）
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

// チェックログ更新
export async function updateCheckLogs(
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

  // デバッグ用ログ（必要に応じて削除）
  console.log('[updateCheckLogs] start', { logDate, checkedItemIds })

  // 指定日付の既存のcheck_logsを削除（該当ユーザーのみ）
  const { error: deleteError } = await supabase
    .from('check_logs')
    .delete()
    .eq('user_id', user.id)
    .eq('log_date', logDate)

  if (deleteError) {
    console.error('[updateCheckLogs] deleteError', deleteError)
    return { error: deleteError.message }
  }

  // 新しいcheck_logsレコードを一括挿入
  const logsToInsert: {
    user_id: string
    master_item_id: string
    log_date: string
  }[] = []

  // 朝の項目
  for (const masterItemId of checkedItemIds.morning) {
    logsToInsert.push({
      user_id: user.id,
      item_id: masterItemId,
      log_date: logDate,
    })
  }

  // 夜の項目
  for (const masterItemId of checkedItemIds.evening) {
    logsToInsert.push({
      user_id: user.id,
      item_id: masterItemId,
      log_date: logDate,
    })
  }

  if (logsToInsert.length > 0) {
    const { error: insertError } = await supabase
      .from('check_logs')
      .insert(logsToInsert)

    if (insertError) {
      console.error('[updateCheckLogs] insertError', insertError, { logsToInsert })
      return { error: insertError.message }
    }
  }

  console.log('[updateCheckLogs] success', { count: logsToInsert.length })
  return { success: true }
}

// チェックログ取得
export async function getCheckLogs(logDate: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { morning: [], evening: [] }
  }

  console.log('[getCheckLogs] start', { logDate, userId: user.id })

  const { data: checkLogs, error } = await supabase
    .from('check_logs')
    .select(`
      item_id,
      mst_check_items!inner (
        category
      )
    `)
    .eq('user_id', user.id)
    .eq('log_date', logDate)

  if (error || !checkLogs) {
    if (error) {
      console.error('[getCheckLogs] error', error)
    }
    return { morning: [], evening: [] }
  }

  // 朝と夜の項目IDを分ける
  const morningItemIds: string[] = []
  const eveningItemIds: string[] = []

  for (const log of checkLogs) {
    const checkItem = log.mst_check_items as unknown as { category: string } | { category: string }[]
    const item = Array.isArray(checkItem) ? checkItem[0] : checkItem

    if (item && item.category === 'morning') {
      morningItemIds.push(log.item_id)
    } else if (item && item.category === 'night') {
      eveningItemIds.push(log.item_id)
    }
  }

  console.log('[getCheckLogs] result', {
    morningCount: morningItemIds.length,
    eveningCount: eveningItemIds.length,
  })

  return {
    morning: morningItemIds,
    evening: eveningItemIds,
  }
}

// 本日の達成率取得
export async function getTodayCompletionRate(logDate?: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  console.log('[getTodayCompletionRate] start', { userId: user.id })

  // 日付はクライアント側のローカル日付を優先し、未指定時のみサーバー日付を使用
  const targetDate = logDate || new Date().toISOString().split('T')[0]

  // ユーザー選択項目の総数を取得
  const { error: totalItemsError, count: totalCount } = await supabase
    .from('user_check_items')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (totalItemsError) {
    console.error('[getTodayCompletionRate] totalItemsError', totalItemsError)
    return { error: totalItemsError.message }
  }

  const total = totalCount || 0

  if (total === 0) {
    console.log('[getTodayCompletionRate] no user_check_items')
    return { completionRate: 0, checkedCount: 0, totalCount: 0 }
  }

  // 本日のチェック済み項目数を取得
  const { data: checkedLogs, error: checkedLogsError } = await supabase
    .from('check_logs')
    .select('item_id')
    .eq('user_id', user.id)
    .eq('log_date', targetDate)

  if (checkedLogsError) {
    console.error('[getTodayCompletionRate] checkedLogsError', checkedLogsError)
    return { error: checkedLogsError.message }
  }

  // 重複を排除してチェック済み項目数を計算
  const checkedItemIds = new Set(checkedLogs?.map((log) => log.item_id) || [])
  const checkedCount = checkedItemIds.size

  // 達成率を計算（0-100%）
  const completionRate = Math.round((checkedCount / total) * 100)

  const result = {
    completionRate,
    checkedCount,
    totalCount: total,
  }

  console.log('[getTodayCompletionRate] result', result)
  return result
}
