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
