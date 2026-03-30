'use server'

import { getCurrentUser } from '@/app/api/auth'
import {
  saveDailyLog as apiSaveDailyLog,
  getDailyLog as apiGetDailyLog,
  getDailyLogsByMonth as apiGetDailyLogsByMonth,
} from '@/app/api/daily-log'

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

export async function getDailyLog(logDate: string) {
  const user = await getCurrentUser()
  if (!user) {
    return null
  }

  return apiGetDailyLog(user.id, logDate)
}

export async function getDailyLogsByMonth(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetDailyLogsByMonth(user.id, year, month)
}
