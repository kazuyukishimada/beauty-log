import { createClient } from '@/lib/supabase/server'
import type { DailyLog } from '@/app/api/daily-log'
import type { BeautyExpense } from '@/app/api/beauty-expense'

/**
 * 月内の日別チェックリスト達成率を取得
 */
export interface DailyCompletionRate {
  date: string
  rate: number
  checkedCount: number
  totalCount: number
}

export async function getMonthlyCompletionRates(
  userId: string,
  year: number,
  month: number
): Promise<DailyCompletionRate[]> {
  const supabase = await createClient()

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  // ユーザー選択項目の総数を取得
  const { count: totalCount } = await supabase
    .from('user_check_items')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)

  const total = totalCount || 0

  if (total === 0) {
    return []
  }

  // 月内の全チェックログを取得
  const { data: checkLogs, error } = await supabase
    .from('check_logs')
    .select('item_id, log_date')
    .eq('user_id', userId)
    .gte('log_date', startDate)
    .lte('log_date', endDate)

  if (error || !checkLogs) {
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

  const results: DailyCompletionRate[] = []
  for (const [date, items] of dateMap) {
    const checkedCount = items.size
    results.push({
      date,
      rate: Math.round((checkedCount / total) * 100),
      checkedCount,
      totalCount: total,
    })
  }

  // 日付順にソート
  results.sort((a, b) => a.date.localeCompare(b.date))

  return results
}

/**
 * 月内の全デイリーログを取得（コンディションスコア推移用）
 */
export async function getMonthlyDailyLogs(
  userId: string,
  year: number,
  month: number
): Promise<DailyLog[]> {
  const supabase = await createClient()

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', userId)
    .gte('log_date', startDate)
    .lte('log_date', endDate)
    .order('log_date', { ascending: true })

  if (error || !data) {
    return []
  }

  return data as DailyLog[]
}

/**
 * 月内の美容費をカテゴリ別に集計
 */
export interface ExpenseSummary {
  category: string
  total: number
  count: number
}

export async function getMonthlyExpenseSummary(
  userId: string,
  year: number,
  month: number
): Promise<{ expenses: BeautyExpense[]; summary: ExpenseSummary[]; grandTotal: number }> {
  const supabase = await createClient()

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('beauty_expenses')
    .select('*')
    .eq('user_id', userId)
    .gte('expense_date', startDate)
    .lte('expense_date', endDate)
    .order('expense_date', { ascending: true })

  if (error || !data) {
    return { expenses: [], summary: [], grandTotal: 0 }
  }

  const expenses = data as BeautyExpense[]

  // カテゴリ別に集計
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

  return { expenses, summary, grandTotal }
}

/**
 * 月間サマリーデータ
 */
export interface MonthlySummaryData {
  avgFaceScore: number | null
  avgHairScore: number | null
  avgCompletionRate: number | null
  totalExpense: number
  loggedDays: number
  topFaceItems: { item: string; count: number }[]
  topHairItems: { item: string; count: number }[]
  avgWaterIntake: number | null
  avgSleepHours: number | null
  avgSleepQuality: number | null
  topSkinConditions: { item: string; count: number }[]
}

export async function getMonthlySummary(
  userId: string,
  year: number,
  month: number
): Promise<MonthlySummaryData> {
  const [dailyLogs, completionRates, expenseSummary] = await Promise.all([
    getMonthlyDailyLogs(userId, year, month),
    getMonthlyCompletionRates(userId, year, month),
    getMonthlyExpenseSummary(userId, year, month),
  ])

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
    totalExpense: expenseSummary.grandTotal,
    loggedDays: dailyLogs.length,
    topFaceItems,
    topHairItems,
    avgWaterIntake,
    avgSleepHours,
    avgSleepQuality,
    topSkinConditions,
  }
}
