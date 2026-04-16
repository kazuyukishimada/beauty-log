'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import {
  updateCheckLogs as apiUpdateCheckLogs,
  getCheckLogs as apiGetCheckLogs,
  getTodayCompletionRate as apiGetTodayCompletionRate,
} from '@/lib/repositories/check-logs'

export async function updateCheckLogs(
  logDate: string,
  checkedItemIds: { morning: string[]; evening: string[] }
) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  if (!logDate) {
    return { error: '日付が必要です' }
  }

  return apiUpdateCheckLogs(user.id, logDate, checkedItemIds)
}

export async function getCheckLogs(logDate: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { morning: [], evening: [] }
  }

  return apiGetCheckLogs(user.id, logDate)
}

export async function getTodayCompletionRate(logDate?: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  console.log('[getTodayCompletionRate] start', { userId: user.id })

  const targetDate = logDate || new Date().toISOString().split('T')[0]

  return apiGetTodayCompletionRate(user.id, targetDate)
}
