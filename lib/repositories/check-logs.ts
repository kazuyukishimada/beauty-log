import { createClient } from '@/lib/supabase/server'
import type { CheckLogsResult } from '@/types/check-logs'
import { calculateCompletionRate } from '@/lib/services/checklist-service'

/**
 * チェックログ更新（daily_logsの配列カラムを更新）
 */
export async function updateCheckLogs(
  userId: string,
  logDate: string,
  checkedItemIds: { morning: string[]; evening: string[] }
) {
  const supabase = await createClient()

  console.log('[updateCheckLogs] start', { logDate, checkedItemIds })

  // 既存のdaily_logsレコードを確認
  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  const dataToSave = {
    morning_checked_items: checkedItemIds.morning,
    evening_checked_items: checkedItemIds.evening,
  }

  if (existingLog) {
    // 既存レコードを更新
    const { error } = await supabase
      .from('daily_logs')
      .update(dataToSave)
      .eq('id', existingLog.id)

    if (error) {
      console.error('[updateCheckLogs] updateError', error)
      return { error: error.message }
    }
  } else {
    // daily_logsレコードがない場合は新規作成（チェックリストだけ保存）
    const { error } = await supabase
      .from('daily_logs')
      .insert({
        user_id: userId,
        log_date: logDate,
        ...dataToSave,
      })

    if (error) {
      console.error('[updateCheckLogs] insertError', error)
      return { error: error.message }
    }
  }

  console.log('[updateCheckLogs] success', {
    morningCount: checkedItemIds.morning.length,
    eveningCount: checkedItemIds.evening.length,
  })
  return { success: true }
}

/**
 * チェックログ取得（daily_logsの配列カラムから取得）
 */
export async function getCheckLogs(
  userId: string,
  logDate: string
): Promise<CheckLogsResult> {
  const supabase = await createClient()

  console.log('[getCheckLogs] start', { logDate, userId })

  const { data, error } = await supabase
    .from('daily_logs')
    .select('morning_checked_items, evening_checked_items')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  if (error || !data) {
    if (error && error.code !== 'PGRST116') {
      console.error('[getCheckLogs] error', error)
    }
    return { morning: [], evening: [] }
  }

  const morning = data.morning_checked_items || []
  const evening = data.evening_checked_items || []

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
 * 本日の達成率取得（daily_logsの配列カラムから計算）
 */
export async function getTodayCompletionRate(userId: string, logDate: string) {
  const supabase = await createClient()

  console.log('[getTodayCompletionRate] start', { userId })

  // ユーザー選択項目の総数を取得
  const total = await getUserCheckItemsCount(userId)

  if (total === 0) {
    console.log('[getTodayCompletionRate] no user_check_items')
    return { completionRate: 0, checkedCount: 0, totalCount: 0 }
  }

  // daily_logsからチェック済みアイテムを取得
  const { data, error: fetchError } = await supabase
    .from('daily_logs')
    .select('morning_checked_items, evening_checked_items')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  if (fetchError && fetchError.code !== 'PGRST116') {
    console.error('[getTodayCompletionRate] fetchError', fetchError)
    return { error: fetchError.message }
  }

  // 朝と夜のチェック済みアイテムを合算（重複排除）
  const morningItems = data?.morning_checked_items || []
  const eveningItems = data?.evening_checked_items || []
  const checkedItemIds = new Set([...morningItems, ...eveningItems])
  const checkedCount = checkedItemIds.size

  const result = calculateCompletionRate(checkedCount, total)

  console.log('[getTodayCompletionRate] result', result)
  return result
}
