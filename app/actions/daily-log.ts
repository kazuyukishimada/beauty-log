'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import { getCurrentHistoryCutoff } from '@/lib/repositories/entitlement'
import {
  saveDailyLog as apiSaveDailyLog,
  getDailyLog as apiGetDailyLog,
  getDailyLogsByMonth as apiGetDailyLogsByMonth,
} from '@/lib/repositories/daily-log'

/** 無料プランの閲覧期間外（cutoff より前）かどうか。月末日で判定する。 */
function isMonthBeforeCutoff(cutoff: string | null, year: number, month: number): boolean {
  if (!cutoff) return false
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-31`
  return monthEnd < cutoff
}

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

  // 拡張フィールド
  const skinConditions = formData.getAll('skinConditions') as string[]
  const skinComment = formData.get('skinComment') as string
  const waterIntakeMl = formData.get('waterIntakeMl')
    ? parseInt(formData.get('waterIntakeMl') as string)
    : null
  const sleepHours = formData.get('sleepHours')
    ? parseFloat(formData.get('sleepHours') as string)
    : null
  const sleepQuality = formData.get('sleepQuality')
    ? parseInt(formData.get('sleepQuality') as string)
    : null
  const dietMemo = formData.get('dietMemo') as string
  const menstrualDay = formData.get('menstrualDay')
    ? parseInt(formData.get('menstrualDay') as string)
    : null
  const weather = formData.get('weather') as string
  const temperature = formData.get('temperature')
    ? parseFloat(formData.get('temperature') as string)
    : null
  const humidity = formData.get('humidity')
    ? parseInt(formData.get('humidity') as string)
    : null
  const allergyChecks = formData.getAll('allergyCheckIds') as string[]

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
    skin_conditions: skinConditions,
    skin_comment: skinComment || null,
    water_intake_ml: waterIntakeMl,
    sleep_hours: sleepHours,
    sleep_quality: sleepQuality,
    diet_memo: dietMemo || null,
    menstrual_day: menstrualDay,
    weather: weather || null,
    temperature: temperature,
    humidity: humidity,
    allergy_check_ids: allergyChecks,
  })
}

export async function getDailyLog(logDate: string) {
  const user = await getCurrentUser()
  if (!user) {
    return null
  }

  // 無料プランは直近3ヶ月のみ閲覧可（サーバー側で強制）
  const cutoff = await getCurrentHistoryCutoff()
  if (cutoff && logDate < cutoff) {
    return null
  }

  return apiGetDailyLog(user.id, logDate)
}

export async function getDailyLogsByMonth(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  // 無料プランは直近3ヶ月のみ閲覧可（サーバー側で強制）
  const cutoff = await getCurrentHistoryCutoff()
  if (isMonthBeforeCutoff(cutoff, year, month)) {
    return []
  }

  return apiGetDailyLogsByMonth(user.id, year, month)
}
