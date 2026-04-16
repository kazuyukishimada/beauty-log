import { createClient } from '@/lib/supabase/server'
import type { Salon, SalonInput } from '@/types/salon'

/**
 * サロン新規作成
 */
export async function createSalon(
  userId: string,
  input: SalonInput
): Promise<{ success: true; data: Salon } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('salons')
    .insert({
      user_id: userId,
      name: input.name,
      category: input.category,
      phone: input.phone ?? null,
      address: input.address ?? null,
      url: input.url ?? null,
      memo: input.memo ?? null,
    })
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '保存に失敗しました' }
  }

  return { success: true, data: data as Salon }
}

/**
 * サロン一覧取得
 */
export async function getSalons(userId: string): Promise<Salon[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('salons')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error || !data) {
    return []
  }

  return data as Salon[]
}

/**
 * サロン更新
 */
export async function updateSalon(
  userId: string,
  salonId: string,
  input: SalonInput
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('salons')
    .update({
      name: input.name,
      category: input.category,
      phone: input.phone ?? null,
      address: input.address ?? null,
      url: input.url ?? null,
      memo: input.memo ?? null,
    })
    .eq('id', salonId)
    .eq('user_id', userId)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

/**
 * サロン削除
 */
export async function deleteSalon(
  userId: string,
  salonId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('salons')
    .delete()
    .eq('id', salonId)
    .eq('user_id', userId)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
