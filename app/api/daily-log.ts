import { createClient } from '@/lib/supabase/server'

export interface DailyLog {
  id: string
  user_id: string
  log_date: string
  face_condition_score: number | null
  hair_condition_score: number | null
  memo: string | null
  face_items: string[]
  hair_items: string[]
  skin_conditions: string[]
  skin_comment: string | null
  water_intake_ml: number | null
  sleep_hours: number | null
  sleep_quality: number | null
  diet_memo: string | null
  menstrual_day: number | null
  weather: string | null
  temperature: number | null
  humidity: number | null
  created_at: string
  updated_at: string
}

export interface DailyLogInput {
  log_date: string
  face_condition_score: number | null
  hair_condition_score: number | null
  memo: string | null
  face_items: string[]
  hair_items: string[]
  skin_conditions: string[]
  skin_comment: string | null
  water_intake_ml: number | null
  sleep_hours: number | null
  sleep_quality: number | null
  diet_memo: string | null
  menstrual_day: number | null
  weather: string | null
  temperature: number | null
  humidity: number | null
}

/**
 * デイリーログ保存
 */
export async function saveDailyLog(userId: string, logData: DailyLogInput) {
  const supabase = await createClient()

  // 既存レコード確認
  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', logData.log_date)
    .single()

  const dataToSave = {
    user_id: userId,
    ...logData,
  }

  if (existingLog) {
    // 更新
    const { error } = await supabase
      .from('daily_logs')
      .update(dataToSave)
      .eq('id', existingLog.id)
    if (error) {
      return { error: error.message }
    }
  } else {
    // 新規登録
    const { error } = await supabase.from('daily_logs').insert(dataToSave)
    if (error) {
      return { error: error.message }
    }
  }

  return { success: true }
}

/**
 * 日付別データ取得
 */
export async function getDailyLog(
  userId: string,
  logDate: string
): Promise<DailyLog | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .single()

  if (error || !data) {
    return null
  }

  return data as DailyLog
}

/**
 * 月別データ取得
 */
export async function getDailyLogsByMonth(
  userId: string,
  year: number,
  month: number
): Promise<string[]> {
  const supabase = await createClient()

  // 月の最初と最後の日を計算
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0).toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('daily_logs')
    .select('log_date')
    .eq('user_id', userId)
    .gte('log_date', startDate)
    .lte('log_date', endDate)

  if (error || !data) {
    return []
  }

  return data.map((log) => log.log_date)
}
