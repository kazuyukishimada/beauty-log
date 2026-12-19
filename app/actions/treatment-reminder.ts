'use server'

import { getCurrentUser } from '@/lib/repositories/auth'
import { enforceLimit } from '@/lib/repositories/entitlement'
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

  // 無料プランの件数上限チェック（サーバー側で強制）
  const limit = await enforceLimit('reminders')
  if (!limit.ok) return { error: limit.error }

  const title = formData.get('title') as string
  const category = formData.get('category') as string
  const reservationDate = formData.get('reservationDate') as string
  const salonId = formData.get('salonId') as string | null
  const memo = formData.get('memo') as string | null
  const notifyByEmail = formData.get('notifyByEmail') !== 'false'

  if (!title || !category || !reservationDate) {
    return { error: 'タイトル・カテゴリ・予約日は必須です' }
  }

  return apiCreate(user.id, {
    title,
    category,
    reservation_date: reservationDate,
    salon_id: salonId || null,
    memo: memo || null,
    notify_by_email: notifyByEmail,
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
