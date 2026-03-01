'use server'

import { getCurrentUser, logoutUser } from '@/lib/api/auth'
import {
  saveDailyLog as apiSaveDailyLog,
  getDailyLog as apiGetDailyLog,
  getDailyLogsByMonth as apiGetDailyLogsByMonth,
} from '@/lib/api/daily-log'
import { getUserCheckItems as apiGetUserCheckItems } from '@/lib/api/check-items'
import {
  updateCheckLogs as apiUpdateCheckLogs,
  getCheckLogs as apiGetCheckLogs,
  getTodayCompletionRate as apiGetTodayCompletionRate,
} from '@/lib/api/check-logs'
import { redirect } from 'next/navigation'

// ログアウト
export async function logout() {
  const result = await logoutUser()
  if ('error' in result) {
    console.error('Logout error:', result.error)
  }
  redirect('/login')
}

// デイリーログ保存
export async function saveDailyLog(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const logDate = formData.get('logDate') as string
  const faceConditionScore = formData.get('faceConditionScore')
    ? parseInt(formData.get('faceConditionScore') as string)
    : null
  const hairConditionScore = formData.get('hairConditionScore')
    ? parseInt(formData.get('hairConditionScore') as string)
    : null
  const faceItems = formData.getAll('faceItems') as string[]
  const hairItems = formData.getAll('hairItems') as string[]
  const memo = formData.get('memo') as string

  if (!logDate) {
    return { error: '日付が必要です' }
  }

  // バリデーション
  if (!faceConditionScore) {
    return { error: '肌の状態を選択してください' }
  }
  if (!hairConditionScore) {
    return { error: '髪の状態を選択してください' }
  }

  return apiSaveDailyLog(user.id, {
    log_date: logDate,
    face_condition_score: faceConditionScore,
    hair_condition_score: hairConditionScore,
    memo: memo || null,
    face_items: faceItems,
    hair_items: hairItems,
  })
}

// 日付別データ取得
export async function getDailyLog(logDate: string) {
  const user = await getCurrentUser()
  if (!user) {
    return null
  }

  return apiGetDailyLog(user.id, logDate)
}

// 月別データ取得
export async function getDailyLogsByMonth(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetDailyLogsByMonth(user.id, year, month)
}

// ユーザー選択項目取得（settingsと共通のロジック）
export async function getUserCheckItems(category?: 'morning' | 'night') {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetUserCheckItems(user.id, category)
}

// チェックログ更新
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

// チェックログ取得
export async function getCheckLogs(logDate: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { morning: [], evening: [] }
  }

  return apiGetCheckLogs(user.id, logDate)
}

// 本日の達成率取得
export async function getTodayCompletionRate(logDate?: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  console.log('[getTodayCompletionRate] start', { userId: user.id })

  // 日付はクライアント側のローカル日付を優先し、未指定時のみサーバー日付を使用
  const targetDate = logDate || new Date().toISOString().split('T')[0]

  return apiGetTodayCompletionRate(user.id, targetDate)
}
