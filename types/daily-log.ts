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
  /** daily_log_allergens テーブルから結合して返す allergen_id の配列 */
  allergy_checks: string[]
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
  /** daily_log_allergens に保存する allergen_id の配列 */
  allergy_check_ids: string[]
}
