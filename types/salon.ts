export interface Salon {
  id: string
  user_id: string
  name: string
  category: string
  phone: string | null
  address: string | null
  url: string | null
  memo: string | null
  created_at: string
  updated_at: string
}

export interface SalonInput {
  name: string
  category: string
  phone?: string | null
  address?: string | null
  url?: string | null
  memo?: string | null
}
