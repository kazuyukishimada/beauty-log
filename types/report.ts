export interface DailyCompletionRate {
  date: string
  rate: number
  checkedCount: number
  totalCount: number
}

export interface ExpenseSummary {
  category: string
  total: number
  count: number
}

export interface MonthlySummaryData {
  avgFaceScore: number | null
  avgHairScore: number | null
  avgCompletionRate: number | null
  totalExpense: number
  loggedDays: number
  topFaceItems: { item: string; count: number }[]
  topHairItems: { item: string; count: number }[]
  avgWaterIntake: number | null
  avgSleepHours: number | null
  avgSleepQuality: number | null
  topSkinConditions: { item: string; count: number }[]
}
