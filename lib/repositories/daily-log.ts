import { createClient } from '@/lib/supabase/server'
import type { DailyLog, DailyLogInput } from '@/types/daily-log'

/**
 * デイリーログ保存
 * - daily_logs を upsert した後、allergy_check_ids を daily_log_allergens へ保存する
 */
export async function saveDailyLog(userId: string, logData: DailyLogInput) {
  const supabase = await createClient()

  const { allergy_check_ids, ...logFields } = logData

  // 既存レコード確認
  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', logData.log_date)
    .single()

  const dataToSave = {
    user_id: userId,
    ...logFields,
  }

  let dailyLogId: string

  if (existingLog) {
    // 更新
    const { error } = await supabase
      .from('daily_logs')
      .update(dataToSave)
      .eq('id', existingLog.id)
    if (error) return { error: error.message }
    dailyLogId = existingLog.id
  } else {
    // 新規登録
    const { data, error } = await supabase
      .from('daily_logs')
      .insert(dataToSave)
      .select('id')
      .single()
    if (error || !data) return { error: error?.message ?? '保存に失敗しました' }
    dailyLogId = data.id
  }

  // アレルゲンチェックを daily_log_allergens へ保存（全置換）
  const { error: deleteError } = await supabase
    .from('daily_log_allergens')
    .delete()
    .eq('daily_log_id', dailyLogId)
  if (deleteError) return { error: deleteError.message }

  if (allergy_check_ids.length > 0) {
    const { error: insertError } = await supabase
      .from('daily_log_allergens')
      .insert(
        allergy_check_ids.map((allergenId) => ({
          daily_log_id: dailyLogId,
          user_id: userId,
          allergen_id: allergenId,
        }))
      )
    if (insertError) return { error: insertError.message }
  }

  return { success: true }
}

/**
 * 日付別データ取得
 * - daily_log_allergens から allergy_checks を結合して返す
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

  // アレルゲンチェックを別途取得
  const { data: allergenRows } = await supabase
    .from('daily_log_allergens')
    .select('allergen_id')
    .eq('daily_log_id', data.id)

  return {
    ...data,
    allergy_checks: allergenRows?.map((r) => r.allergen_id) ?? [],
  } as DailyLog
}

/**
 * 月別データ取得
 * face_condition_score と hair_condition_score が両方 null のレコード
 * （チェックリストのみ入力済み）は除外する
 */
export async function getDailyLogsByMonth(
  userId: string,
  year: number,
  month: number
): Promise<string[]> {
  const supabase = await createClient()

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

  return data
    .filter((log) => log.face_condition_score !== null || log.hair_condition_score !== null)
    .map((log) => log.log_date)
}
