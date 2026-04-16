'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import {
  getMonthlyCompletionRates as apiGetMonthlyCompletionRates,
  getMonthlyDailyLogs as apiGetMonthlyDailyLogs,
  getMonthlyExpenseSummary as apiGetMonthlyExpenseSummary,
  getMonthlySummary as apiGetMonthlySummary,
} from '@/lib/repositories/report'

export async function getMonthlyCompletionRates(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }
  return apiGetMonthlyCompletionRates(user.id, year, month)
}

export async function getMonthlyDailyLogs(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }
  return apiGetMonthlyDailyLogs(user.id, year, month)
}

export async function getMonthlyExpenseSummary(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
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
  return apiGetMonthlySummary(user.id, year, month)
}
