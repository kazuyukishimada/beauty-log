'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import {
  createBeautyExpense as apiCreate,
  getBeautyExpensesByMonth as apiGetByMonth,
  getAllBeautyExpenses as apiGetAll,
  deleteBeautyExpense as apiDelete,
  updateBeautyExpense as apiUpdate,
} from '@/lib/repositories/beauty-expense'

export async function createBeautyExpense(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const expenseDate = formData.get('expenseDate') as string
  const category = formData.get('category') as string
  const amountStr = formData.get('amount') as string
  const memo = formData.get('memo') as string | null

  if (!expenseDate || !category || !amountStr) {
    return { error: '日付・カテゴリ・金額は必須です' }
  }

  const amount = parseInt(amountStr, 10)
  if (isNaN(amount) || amount < 0) {
    return { error: '金額は0以上の整数で入力してください' }
  }

  return apiCreate(user.id, {
    expense_date: expenseDate,
    category,
    amount,
    memo: memo || null,
  })
}

export async function getBeautyExpensesByMonth(year: number, month: number) {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetByMonth(user.id, year, month)
}

export async function deleteBeautyExpense(expenseId: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiDelete(user.id, expenseId)
}

export async function updateBeautyExpense(expenseId: string, formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const expenseDate = formData.get('expenseDate') as string
  const category = formData.get('category') as string
  const amountStr = formData.get('amount') as string
  const memo = formData.get('memo') as string | null

  if (!expenseDate || !category || !amountStr) {
    return { error: '日付・カテゴリ・金額は必須です' }
  }

  const amount = parseInt(amountStr, 10)
  if (isNaN(amount) || amount < 0) {
    return { error: '金額は0以上の整数で入力してください' }
  }

  return apiUpdate(user.id, expenseId, {
    expense_date: expenseDate,
    category,
    amount,
    memo: memo || null,
  })
}

export async function getAllBeautyExpenses() {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetAll(user.id)
}
