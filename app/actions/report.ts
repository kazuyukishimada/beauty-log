'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import { getCurrentHistoryCutoff } from '@/lib/repositories/entitlement'
import {
  getMonthlyCompletionRates as apiGetMonthlyCompletionRates,
  getMonthlyDailyLogs as apiGetMonthlyDailyLogs,
  getMonthlyExpenseSummary as apiGetMonthlyExpenseSummary,
  getMonthlySummary as apiGetMonthlySummary,
} from '@/lib/repositories/report'

/** 無料プランの閲覧期間外（cutoff より前）かどうか。月末日で判定する。 */
function isMonthBeforeCutoff(cutoff: string | null, year: number, month: number): boolean {
  if (!cutoff) return false
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-31`
  return monthEnd < cutoff
}

export async function getMonthlyCompletionRates(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }
  const cutoff = await getCurrentHistoryCutoff()
  if (isMonthBeforeCutoff(cutoff, year, month)) {
    return []
  }
  return apiGetMonthlyCompletionRates(user.id, year, month)
}

export async function getMonthlyDailyLogs(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }
  const cutoff = await getCurrentHistoryCutoff()
  if (isMonthBeforeCutoff(cutoff, year, month)) {
    return []
  }
  return apiGetMonthlyDailyLogs(user.id, year, month)
}

export async function getMonthlyExpenseSummary(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return { expenses: [], summary: [], grandTotal: 0 }
  }
  const cutoff = await getCurrentHistoryCutoff()
  if (isMonthBeforeCutoff(cutoff, year, month)) {
    return { expenses: [], summary: [], grandTotal: 0 }
  }
  return apiGetMonthlyExpenseSummary(user.id, year, month)
}

export async function getMonthlySummary(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return {
      avgFaceScore: null,
      avgHairScore: null,
      avgCompletionRate: null,
      totalExpense: 0,
      loggedDays: 0,
      topFaceItems: [],
      topHairItems: [],
      avgWaterIntake: null,
      avgSleepHours: null,
      avgSleepQuality: null,
      topSkinConditions: [],
    }
  }
  const cutoff = await getCurrentHistoryCutoff()
  if (isMonthBeforeCutoff(cutoff, year, month)) {
    return {
      avgFaceScore: null,
      avgHairScore: null,
      avgCompletionRate: null,
      totalExpense: 0,
      loggedDays: 0,
      topFaceItems: [],
      topHairItems: [],
      avgWaterIntake: null,
      avgSleepHours: null,
      avgSleepQuality: null,
      topSkinConditions: [],
    }
  }
  return apiGetMonthlySummary(user.id, year, month)
}
