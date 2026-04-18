import { createClient } from '@/lib/supabase/server'
import type { DailyLog } from '@/types/daily-log'
import type { BeautyExpense } from '@/types/beauty-expense'
import type { DailyCompletionRate, MonthlySummaryData } from '@/types/report'
import { calculateDailyCompletionRates } from '@/lib/services/checklist-service'
import { calculateExpenseSummary, calculateMonthlySummary } from '@/lib/services/report-service'

/**
 * 月内の日別チェックリスト達成率を取得（daily_logsの配列カラムから計算）
 */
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

  // 月内のdaily_logsからチェック済みアイテムを取得
  const { data: dailyLogs, error } = await supabase
    .from('daily_logs')
    .select('log_date, morning_checked_items, evening_checked_items')
    .eq('user_id', userId)
    .gte('log_date', startDate)
    .lte('log_date', endDate)

  if (error || !dailyLogs) {
    return []
  }

  return calculateDailyCompletionRates(dailyLogs, total)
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
export async function getMonthlyExpenseSummary(
  userId: string,
  year: number,
  month: number
): Promise<{ expenses: BeautyExpense[]; summary: { category: string; total: number; count: number }[]; grandTotal: number }> {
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
  const { summary, grandTotal } = calculateExpenseSummary(expenses)

  return { expenses, summary, grandTotal }
}

/**
 * 月間サマリーデータ
 */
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

  return calculateMonthlySummary(dailyLogs, completionRates, expenseSummary.grandTotal)
}
