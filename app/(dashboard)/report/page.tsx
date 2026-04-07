import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  getMonthlyCompletionRates,
  getMonthlyDailyLogs,
  getMonthlyExpenseSummary,
  getMonthlySummary,
} from '@/app/actions/report'
import ReportClient from './report-client'

export default async function ReportPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  const [completionRates, dailyLogs, expenseData, monthlySummary] = await Promise.all([
    getMonthlyCompletionRates(year, month),
    getMonthlyDailyLogs(year, month),
    getMonthlyExpenseSummary(year, month),
    getMonthlySummary(year, month),
  ])

  return (
    <ReportClient
      initialYear={year}
      initialMonth={month}
      initialCompletionRates={completionRates}
      initialDailyLogs={dailyLogs}
      initialExpenseSummary={expenseData.summary}
      initialGrandTotal={expenseData.grandTotal}
      initialMonthlySummary={monthlySummary}
    />
  )
}
