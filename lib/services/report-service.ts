import type { DailyLog } from '@/types/daily-log'
import type { BeautyExpense } from '@/types/beauty-expense'
import type { DailyCompletionRate, ExpenseSummary, MonthlySummaryData } from '@/types/report'

/**
 * 美容費をカテゴリ別に集計する
 */
export function calculateExpenseSummary(expenses: BeautyExpense[]): {
  summary: ExpenseSummary[]
  grandTotal: number
} {
  const categoryMap = new Map<string, { total: number; count: number }>()
  let grandTotal = 0

  for (const expense of expenses) {
    const existing = categoryMap.get(expense.category) || { total: 0, count: 0 }
    existing.total += expense.amount
    existing.count += 1
    categoryMap.set(expense.category, existing)
    grandTotal += expense.amount
  }

  const summary: ExpenseSummary[] = Array.from(categoryMap.entries())
    .map(([category, { total, count }]) => ({ category, total, count }))
    .sort((a, b) => b.total - a.total)

  return { summary, grandTotal }
}

/**
 * 月間サマリーを計算する
 */
export function calculateMonthlySummary(
  dailyLogs: DailyLog[],
  completionRates: DailyCompletionRate[],
  grandTotal: number
): MonthlySummaryData {
  // 平均肌スコア
  const faceScores = dailyLogs
    .map((l) => l.face_condition_score)
    .filter((s): s is number => s !== null)
  const avgFaceScore =
    faceScores.length > 0
      ? Math.round((faceScores.reduce((a, b) => a + b, 0) / faceScores.length) * 10) / 10
      : null

  // 平均髪スコア
  const hairScores = dailyLogs
    .map((l) => l.hair_condition_score)
    .filter((s): s is number => s !== null)
  const avgHairScore =
    hairScores.length > 0
      ? Math.round((hairScores.reduce((a, b) => a + b, 0) / hairScores.length) * 10) / 10
      : null

  // 平均達成率
  const avgCompletionRate =
    completionRates.length > 0
      ? Math.round(
          completionRates.reduce((a, b) => a + b.rate, 0) / completionRates.length
        )
      : null

  // 最頻使用アイテム（TOP3）
  const faceItemCounts = new Map<string, number>()
  const hairItemCounts = new Map<string, number>()

  for (const log of dailyLogs) {
    if (log.face_items) {
      for (const item of log.face_items) {
        faceItemCounts.set(item, (faceItemCounts.get(item) || 0) + 1)
      }
    }
    if (log.hair_items) {
      for (const item of log.hair_items) {
        hairItemCounts.set(item, (hairItemCounts.get(item) || 0) + 1)
      }
    }
  }

  const topFaceItems = Array.from(faceItemCounts.entries())
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  const topHairItems = Array.from(hairItemCounts.entries())
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  // 平均水分摂取量
  const waterIntakes = dailyLogs
    .map((l) => l.water_intake_ml)
    .filter((v): v is number => v !== null)
  const avgWaterIntake =
    waterIntakes.length > 0
      ? Math.round(waterIntakes.reduce((a, b) => a + b, 0) / waterIntakes.length)
      : null

  // 平均睡眠時間
  const sleepHoursArr = dailyLogs
    .map((l) => l.sleep_hours)
    .filter((v): v is number => v !== null)
  const avgSleepHours =
    sleepHoursArr.length > 0
      ? Math.round((sleepHoursArr.reduce((a, b) => a + b, 0) / sleepHoursArr.length) * 10) / 10
      : null

  // 平均睡眠の質
  const sleepQualities = dailyLogs
    .map((l) => l.sleep_quality)
    .filter((v): v is number => v !== null)
  const avgSleepQuality =
    sleepQualities.length > 0
      ? Math.round((sleepQualities.reduce((a, b) => a + b, 0) / sleepQualities.length) * 10) / 10
      : null

  // 肌の症状トップ3
  const skinConditionCounts = new Map<string, number>()
  for (const log of dailyLogs) {
    if (log.skin_conditions) {
      for (const condition of log.skin_conditions) {
        skinConditionCounts.set(condition, (skinConditionCounts.get(condition) || 0) + 1)
      }
    }
  }
  const topSkinConditions = Array.from(skinConditionCounts.entries())
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  return {
    avgFaceScore,
    avgHairScore,
    avgCompletionRate,
    totalExpense: grandTotal,
    loggedDays: dailyLogs.length,
    topFaceItems,
    topHairItems,
    avgWaterIntake,
    avgSleepHours,
    avgSleepQuality,
    topSkinConditions,
  }
}
