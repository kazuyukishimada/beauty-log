import { createClient } from '@/lib/supabase/server'
import type { BeautyTreatment, BeautyTreatmentInput } from '@/types/beauty-treatment'

/**
 * 施術記録を保存（新規作成）
 */
export async function createBeautyTreatment(
  userId: string,
  input: BeautyTreatmentInput
): Promise<{ success: true; data: BeautyTreatment } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('beauty_treatments')
    .insert({
      user_id: userId,
      salon_id: input.salon_id ?? null,
      treatment_date: input.treatment_date,
      category: input.category,
      menu: input.menu,
      amount: input.amount ?? null,
      satisfaction: input.satisfaction ?? null,
      memo: input.memo ?? null,
      next_reservation_date: input.next_reservation_date ?? null,
    })
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '保存に失敗しました' }
  }

  return { success: true, data: data as BeautyTreatment }
}

/**
 * 施術記録一覧取得
 */
export async function getBeautyTreatments(
  userId: string
): Promise<BeautyTreatment[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('beauty_treatments')
    .select('*')
    .eq('user_id', userId)
    .order('treatment_date', { ascending: false })

  if (error || !data) {
    return []
  }

  return data as BeautyTreatment[]
}

/**
 * 施術記録削除
 */
export async function deleteBeautyTreatment(
  userId: string,
  treatmentId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('beauty_treatments')
    .delete()
    .eq('id', treatmentId)
    .eq('user_id', userId)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
