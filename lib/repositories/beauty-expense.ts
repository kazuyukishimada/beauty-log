import { createClient } from '@/lib/supabase/server'
import type { BeautyExpense, BeautyExpenseInput } from '@/types/beauty-expense'

/**
 * 美容代を保存（新規作成）
 */
export async function createBeautyExpense(
  userId: string,
  input: BeautyExpenseInput
): Promise<{ success: true; data: BeautyExpense } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('beauty_expenses')
    .insert({
      user_id: userId,
      expense_date: input.expense_date,
      category: input.category,
      amount: input.amount,
      memo: input.memo ?? null,
    })
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '保存に失敗しました' }
  }

  return { success: true, data: data as BeautyExpense }
}

/**
 * 指定月の美容代一覧取得
 */
export async function getBeautyExpensesByMonth(
  userId: string,
  year: number,
  month: number
): Promise<BeautyExpense[]> {
  const supabase = await createClient()

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  // 翌月の0日 = 今月の最終日
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('beauty_expenses')
    .select('*')
    .eq('user_id', userId)
    .gte('expense_date', startDate)
    .lte('expense_date', endDate)
    .order('expense_date', { ascending: false })

  if (error || !data) {
    return []
  }

  return data as BeautyExpense[]
}

/**
 * 美容代の全件取得
 */
export async function getAllBeautyExpenses(
  userId: string
): Promise<BeautyExpense[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('beauty_expenses')
    .select('*')
    .eq('user_id', userId)
    .order('expense_date', { ascending: false })

  if (error || !data) {
    return []
  }

  return data as BeautyExpense[]
}

/**
 * 美容代を更新
 */
export async function updateBeautyExpense(
  userId: string,
  expenseId: string,
  input: BeautyExpenseInput
): Promise<{ success: true; data: BeautyExpense } | { error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('beauty_expenses')
    .update({
      expense_date: input.expense_date,
      category: input.category,
      amount: input.amount,
      memo: input.memo ?? null,
    })
    .eq('id', expenseId)
    .eq('user_id', userId)
    .select()
    .single()

  if (error || !data) {
    return { error: error?.message ?? '更新に失敗しました' }
  }

  return { success: true, data: data as BeautyExpense }
}

/**
 * 美容代を削除
 */
export async function deleteBeautyExpense(
  userId: string,
  expenseId: string
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('beauty_expenses')
    .delete()
    .eq('id', expenseId)
    .eq('user_id', userId)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
