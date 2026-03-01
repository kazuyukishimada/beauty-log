import { createClient } from '@/lib/supabase/server'

export interface CheckLogsResult {
  morning: string[]
  evening: string[]
}

/**
 * チェックログ更新
 */
export async function updateCheckLogs(
  userId: string,
  logDate: string,
  checkedItemIds: { morning: string[]; evening: string[] }
) {
  const supabase = await createClient()

  console.log('[updateCheckLogs] start', { logDate, checkedItemIds })

  // 指定日付の既存のcheck_logsを削除（該当ユーザーのみ）
  const { error: deleteError } = await supabase
    .from('check_logs')
    .delete()
    .eq('user_id', userId)
    .eq('log_date', logDate)

  if (deleteError) {
    console.error('[updateCheckLogs] deleteError', deleteError)
    return { error: deleteError.message }
  }

  // 新しいcheck_logsレコードを一括挿入
  const logsToInsert: {
    user_id: string
    item_id: string
    log_date: string
  }[] = []

  // 朝の項目
  for (const masterItemId of checkedItemIds.morning) {
    logsToInsert.push({
      user_id: userId,
      item_id: masterItemId,
      log_date: logDate,
    })
  }

  // 夜の項目
  for (const masterItemId of checkedItemIds.evening) {
    logsToInsert.push({
      user_id: userId,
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

/**
 * チェックログ取得
 */
export async function getCheckLogs(
  userId: string,
  logDate: string
): Promise<CheckLogsResult> {
  const supabase = await createClient()

  console.log('[getCheckLogs] start', { logDate, userId })

  const { data: checkLogs, error } = await supabase
    .from('check_logs')
    .select(`
      item_id,
      mst_check_items!inner (
        category
      )
    `)
    .eq('user_id', userId)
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

  // 本日のチェック済み項目数を取得
  const { data: checkedLogs, error: checkedLogsError } = await supabase
    .from('check_logs')
    .select('item_id')
    .eq('user_id', userId)
    .eq('log_date', logDate)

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
