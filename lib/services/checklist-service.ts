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
