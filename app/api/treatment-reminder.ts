import { createClient } from '@/lib/supabase/server'

export interface TreatmentReminder {
  id: string
  user_id: string
  salon_id: string | null
  title: string
  category: string
  reservation_date: string
  memo: string | null
  is_done: boolean
  created_at: string
  updated_at: string
}

export interface TreatmentReminderInput {
  salon_id?: string | null
  title: string
  category: string
  reservation_date: string
  memo?: string | null
}

/**
 * リマインダー作成
 */
export async function createTreatmentReminder(
  userId: string,
  input: TreatmentReminderInput
): Promise<{ success: true; data: TreatmentReminder } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('treatment_reminders')
    .insert({
      user_id: userId,
      salon_id: input.salon_id ?? null,
      title: input.title,
      category: input.category,
      reservation_date: input.reservation_date,
      memo: input.memo ?? null,
      is_done: false,
    })
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '保存に失敗しました' }
  }

  return { success: true, data: data as TreatmentReminder }
}

/**
 * リマインダー一覧取得（未完了のもの優先、予約日昇順）
 */
export async function getTreatmentReminders(
  userId: string
): Promise<TreatmentReminder[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('treatment_reminders')
    .select('*')
    .eq('user_id', userId)
    .order('is_done', { ascending: true })
    .order('reservation_date', { ascending: true })

  if (error || !data) {
    return []
  }

  return data as TreatmentReminder[]
}

/**
 * リマインダーの完了/未完了トグル
 */
export async function toggleTreatmentReminder(
  userId: string,
  reminderId: string,
  isDone: boolean
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('treatment_reminders')
    .update({ is_done: isDone })
    .eq('id', reminderId)
    .eq('user_id', userId)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

/**
 * リマインダー削除
 */
export async function deleteTreatmentReminder(
  userId: string,
  reminderId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('treatment_reminders')
    .delete()
    .eq('id', reminderId)
    .eq('user_id', userId)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
