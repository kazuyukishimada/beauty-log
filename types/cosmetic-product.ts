export type CosmeticCategory = 'skincare' | 'haircare' | 'makeup' | 'body' | 'other'
export type UsedFor = 'face' | 'hair' | 'body'

export interface CosmeticProduct {
  id: string
  user_id: string
  name: string
  brand: string | null
  category: CosmeticCategory
  ingredients: string | null
  purchase_date: string | null
  opened_date: string | null
  expiry_date: string | null
  remaining_amount: number | null  // 0-100 (%)
  price: number | null
  rating: number | null            // 1-5
  memo: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CosmeticProductInput {
  name: string
  brand?: string | null
  category: CosmeticCategory
  ingredients?: string | null
  purchase_date?: string | null
  opened_date?: string | null
  expiry_date?: string | null
  remaining_amount?: number | null
  price?: number | null
  rating?: number | null
  memo?: string | null
  is_active?: boolean
}

export interface DailyLogProduct {
  id: string
  daily_log_id: string
  user_id: string
  product_id: string
  used_for: UsedFor
  created_at: string
  // JOIN用
  product?: CosmeticProduct
}

export interface DailyLogProductInput {
  daily_log_id: string
  user_id: string
  product_id: string
  used_for: UsedFor
}
