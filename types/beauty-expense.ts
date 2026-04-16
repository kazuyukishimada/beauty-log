export interface BeautyExpense {
  id: string
  user_id: string
  expense_date: string
  category: string
  amount: number
  memo: string | null
  created_at: string
  updated_at: string
}

export interface BeautyExpenseInput {
  expense_date: string
  category: string
  amount: number
  memo?: string | null
}
