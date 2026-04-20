export interface BeautyTreatment {
  id: string
  user_id: string
  salon_id: string | null
  treatment_date: string
  category: string
  menu: string
  amount: number | null
  satisfaction: number | null
  memo: string | null
  next_reservation_date: string | null
  created_at: string
  updated_at: string
}

export interface BeautyTreatmentInput {
  salon_id?: string | null
  treatment_date: string
  category: string
  menu: string
  amount?: number | null
  satisfaction?: number | null
  memo?: string | null
  next_reservation_date?: string | null
}
