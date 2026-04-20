/**
 * チェックリスト達成率の計算ロジック
 */
export function calculateCompletionRate(checkedCount: number, totalCount: number) {
  if (totalCount === 0) {
    return { completionRate: 0, checkedCount: 0, totalCount: 0 }
  }

  const completionRate = Math.round((checkedCount / totalCount) * 100)

  return {
    completionRate,
    checkedCount,
    totalCount,
  }
}

/**
 * 日付ごとのチェック達成率を計算（daily_logsの配列カラムから）
 */
export function calculateDailyCompletionRates(
  dailyLogs: { log_date: string; morning_checked_items: string[]; evening_checked_items: string[] }[],
  totalItemCount: number
) {
  if (totalItemCount === 0) {
    return []
  }

  const results: { date: string; rate: number; checkedCount: number; totalCount: number }[] = []

  for (const log of dailyLogs) {
    const morningItems = log.morning_checked_items || []
    const eveningItems = log.evening_checked_items || []

    // 朝と夜のチェック済みアイテムを合算（重複排除）
    const allCheckedItems = new Set([...morningItems, ...eveningItems])
    const checkedCount = allCheckedItems.size

    if (checkedCount > 0) {
      results.push({
        date: log.log_date,
        rate: Math.round((checkedCount / totalItemCount) * 100),
        checkedCount,
        totalCount: totalItemCount,
      })
    }
  }

  // 日付順にソート
  results.sort((a, b) => a.date.localeCompare(b.date))

  return results
}
