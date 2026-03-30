import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getDailyLogsByMonth } from '@/app/actions/daily-log'
import { getUserCheckItems } from '@/app/actions/check-items'
import { getBeautyExpensesByMonth } from '@/app/actions/beauty-expense'
import HomeClient from './home-client'

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Middlewareで保護されているため、このチェックは念のため
  if (!user) {
    redirect('/login')
  }

  // 今月のログ日付・チェック項目・美容代を取得
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const [initialLogDates, initialUserCheckItems, initialExpenses] = await Promise.all([
    getDailyLogsByMonth(year, month),
    getUserCheckItems(),
    getBeautyExpensesByMonth(year, month),
  ])

  return (
    <HomeClient
      initialLogDates={initialLogDates}
      initialUserCheckItems={initialUserCheckItems}
      initialExpenses={initialExpenses}
      currentYear={year}
      currentMonth={month}
    />
  )
}
