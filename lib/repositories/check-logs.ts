import { createClient } from '@/lib/supabase/server'
import type { CheckLogsResult } from '@/types/check-logs'
import { calculateCompletionRate } from '@/lib/services/checklist-service'

/**
 * チェックログ更新
 * daily_log_check_items テーブルを全置換する
 */
export async function updateCheckLogs(
  userId: string,
  logDate: string,
  checkedItemIds: { morning: string[]; evening: string[] }
) {
  const supabase = await createClient()

  console.log('[updateCheckLogs] start', { logDate, checkedItemIds })

  // daily_logs レコードを確認（なければ作成）
  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  let dailyLogId: string

  if (existingLog) {
    dailyLogId = existingLog.id
  } else {
    const { data: newLog, error: insertError } = await supabase
      .from('daily_logs')
      .insert({ user_id: userId, log_date: logDate })
      .select('id')
      .single()
    if (insertError || !newLog) {
      console.error('[updateCheckLogs] insertError', insertError)
      return { error: insertError?.message ?? '保存に失敗しました' }
    }
    dailyLogId = newLog.id
  }

  // 既存チェック項目を全削除
  const { error: deleteError } = await supabase
    .from('daily_log_check_items')
    .delete()
    .eq('daily_log_id', dailyLogId)

  if (deleteError) {
    console.error('[updateCheckLogs] deleteError', deleteError)
    return { error: deleteError.message }
  }

  // 朝・夜をまとめて挿入
  const rows = [
    ...checkedItemIds.morning.map((id) => ({
      daily_log_id: dailyLogId,
      user_id: userId,
      check_item_id: id,
      timing: 'morning' as const,
    })),
    ...checkedItemIds.evening.map((id) => ({
      daily_log_id: dailyLogId,
      user_id: userId,
      check_item_id: id,
      timing: 'evening' as const,
    })),
  ]

  if (rows.length > 0) {
    const { error: insertError } = await supabase
      .from('daily_log_check_items')
      .insert(rows)
    if (insertError) {
      console.error('[updateCheckLogs] insertError', insertError)
      return { error: insertError.message }
    }
  }

  console.log('[updateCheckLogs] success', {
    morningCount: checkedItemIds.morning.length,
    eveningCount: checkedItemIds.evening.length,
  })
  return { success: true }
}

/**
 * チェックログ取得
 * daily_log_check_items テーブルから timing 別に返す
 */
export async function getCheckLogs(
  userId: string,
  logDate: string
): Promise<CheckLogsResult> {
  const supabase = await createClient()

  console.log('[getCheckLogs] start', { logDate, userId })

  // daily_log_id を取得
  const { data: logRow, error: logError } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  if (logError || !logRow) {
    if (logError && logError.code !== 'PGRST116') {
      console.error('[getCheckLogs] logError', logError)
    }
    return { morning: [], evening: [] }
  }

  // チェック項目を取得
  const { data, error } = await supabase
    .from('daily_log_check_items')
    .select('check_item_id, timing')
    .eq('daily_log_id', logRow.id)

  if (error || !data) {
    console.error('[getCheckLogs] error', error)
    return { morning: [], evening: [] }
  }

  const morning = data.filter((r) => r.timing === 'morning').map((r) => r.check_item_id)
  const evening = data.filter((r) => r.timing === 'evening').map((r) => r.check_item_id)

  console.log('[getCheckLogs] result', {
    morningCount: morning.length,
    eveningCount: evening.length,
  })

  return { morning, evening }
}

/**
 * ユーザーチェックアイテム総数取得
 */
export async function getUserCheckItemsCount(userId: string): Promise<number> {
  const supabase = await createClient()

  const { error, count } = await supabase
    .from('user_check_items')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (error) {
    console.error('[getUserCheckItemsCount] error', error)
    return 0
  }

  return count || 0
}

/**
 * 本日の達成率取得
 * daily_log_check_items から check_item_id をユニーク集計して算出する
 */
export async function getTodayCompletionRate(userId: string, logDate: string) {
  const supabase = await createClient()

  console.log('[getTodayCompletionRate] start', { userId, logDate })

  // ユーザー選択項目の総数
  const total = await getUserCheckItemsCount(userId)

  if (total === 0) {
    console.log('[getTodayCompletionRate] no user_check_items')
    return { completionRate: 0, checkedCount: 0, totalCount: 0 }
  }

  // daily_log_id を取得
  const { data: logRow, error: logError } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  if (logError && logError.code !== 'PGRST116') {
    console.error('[getTodayCompletionRate] logError', logError)
    return { error: logError.message }
  }

  if (!logRow) {
    return { completionRate: 0, checkedCount: 0, totalCount: total }
  }

  // チェック済みアイテムを取得（朝・夜の重複は check_item_id でユニーク化）
  const { data: checkItems, error: checkError } = await supabase
    .from('daily_log_check_items')
    .select('check_item_id')
    .eq('daily_log_id', logRow.id)

  if (checkError) {
    console.error('[getTodayCompletionRate] checkError', checkError)
    return { error: checkError.message }
  }

  const checkedCount = new Set(checkItems?.map((r) => r.check_item_id) ?? []).size

  const result = calculateCompletionRate(checkedCount, total)
  console.log('[getTodayCompletionRate] result', result)
  return result
}
