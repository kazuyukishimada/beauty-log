'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import {
  createBeautyTreatment as apiCreate,
  getBeautyTreatments as apiGetAll,
  deleteBeautyTreatment as apiDelete,
} from '@/lib/repositories/beauty-treatment'

export async function createBeautyTreatment(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const treatmentDate = formData.get('treatmentDate') as string
  const category = formData.get('category') as string
  const menu = formData.get('menu') as string
  const salonId = formData.get('salonId') as string | null
  const amountStr = formData.get('amount') as string | null
  const satisfactionStr = formData.get('satisfaction') as string | null
  const memo = formData.get('memo') as string | null
  const nextReservationDate = formData.get('nextReservationDate') as string | null

  if (!treatmentDate || !category || !menu) {
    return { error: '施術日・カテゴリ・メニューは必須です' }
  }

  const amount = amountStr ? parseInt(amountStr, 10) : null
  if (amount !== null && (isNaN(amount) || amount < 0)) {
    return { error: '金額は0以上の整数で入力してください' }
  }

  const satisfaction = satisfactionStr ? parseInt(satisfactionStr, 10) : null
  if (satisfaction !== null && (isNaN(satisfaction) || satisfaction < 1 || satisfaction > 5)) {
    return { error: '満足度は1〜5で入力してください' }
  }

  return apiCreate(user.id, {
    treatment_date: treatmentDate,
    category,
    menu,
    salon_id: salonId || null,
    amount,
    satisfaction,
    memo: memo || null,
    next_reservation_date: nextReservationDate || null,
  })
}

export async function getBeautyTreatments() {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetAll(user.id)
}

export async function deleteBeautyTreatment(treatmentId: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiDelete(user.id, treatmentId)
}
