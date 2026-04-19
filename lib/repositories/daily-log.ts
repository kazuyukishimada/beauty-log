import { createClient } from '@/lib/supabase/server'
import type { DailyLog, DailyLogInput } from '@/types/daily-log'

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
 * face_condition_scoreとhair_condition_scoreが両方nullのレコード
 * （チェックリストのみ入力済み）は除外する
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
    .select('log_date, face_condition_score, hair_condition_score')
    .eq('user_id', userId)
    .gte('log_date', startDate)
    .lte('log_date', endDate)

  if (error || !data) {
    return []
  }

  // チェックリストのみ入力済み（face/hair scoreがnull）のレコードは除外
  return data
    .filter((log) => log.face_condition_score !== null || log.hair_condition_score !== null)
    .map((log) => log.log_date)
}
