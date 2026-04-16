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
 * 日付ごとのチェック達成率を計算
 */
export function calculateDailyCompletionRates(
  checkLogs: { item_id: string; log_date: string }[],
  totalItemCount: number
) {
  if (totalItemCount === 0) {
    return []
  }

  // 日付ごとにグループ化して達成率を計算
  const dateMap = new Map<string, Set<string>>()

  for (const log of checkLogs) {
    if (!dateMap.has(log.log_date)) {
      dateMap.set(log.log_date, new Set())
    }
    dateMap.get(log.log_date)!.add(log.item_id)
  }

  const results: { date: string; rate: number; checkedCount: number; totalCount: number }[] = []
  for (const [date, items] of dateMap) {
    const checkedCount = items.size
    results.push({
      date,
      rate: Math.round((checkedCount / totalItemCount) * 100),
      checkedCount,
      totalCount: totalItemCount,
    })
  }

  // 日付順にソート
  results.sort((a, b) => a.date.localeCompare(b.date))

  return results
}
