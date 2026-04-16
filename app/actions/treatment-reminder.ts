'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import {
  createTreatmentReminder as apiCreate,
  getTreatmentReminders as apiGetAll,
  toggleTreatmentReminder as apiToggle,
  deleteTreatmentReminder as apiDelete,
} from '@/lib/repositories/treatment-reminder'

export async function createTreatmentReminder(formData: FormData) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  const title = formData.get('title') as string
  const category = formData.get('category') as string
  const reservationDate = formData.get('reservationDate') as string
  const salonId = formData.get('salonId') as string | null
  const memo = formData.get('memo') as string | null

  if (!title || !category || !reservationDate) {
    return { error: 'タイトル・カテゴリ・予約日は必須です' }
  }

  return apiCreate(user.id, {
    title,
    category,
    reservation_date: reservationDate,
    salon_id: salonId || null,
    memo: memo || null,
  })
}

export async function getTreatmentReminders() {
  const user = await getCurrentUser()
  if (!user) {
    return []
  }

  return apiGetAll(user.id)
}

export async function toggleTreatmentReminder(reminderId: string, isDone: boolean) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiToggle(user.id, reminderId, isDone)
}

export async function deleteTreatmentReminder(reminderId: string) {
  const user = await getCurrentUser()
  if (!user) {
    return { error: '認証が必要です' }
  }

  return apiDelete(user.id, reminderId)
}
