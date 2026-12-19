export interface TreatmentReminder {
  id: string
  user_id: string
  salon_id: string | null
  title: string
  category: string
  reservation_date: string
  memo: string | null
  is_done: boolean
  /** 予約日の前日にメールで通知するか */
  notify_by_email: boolean
  /** 通知メールを送った日時 */
  notified_at: string | null
  created_at: string
  updated_at: string
}

export interface TreatmentReminderInput {
  salon_id?: string | null
  title: string
  category: string
  reservation_date: string
  memo?: string | null
  notify_by_email?: boolean
}
