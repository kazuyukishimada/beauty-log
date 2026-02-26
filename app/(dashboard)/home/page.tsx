import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getDailyLogsByMonth, getUserCheckItems } from './actions'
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

  // 今月のログ日付とチェック項目を取得
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const [initialLogDates, initialUserCheckItems] = await Promise.all([
    getDailyLogsByMonth(year, month),
    getUserCheckItems(),
  ])

  return (
    <HomeClient
      initialLogDates={initialLogDates}
      initialUserCheckItems={initialUserCheckItems}
    />
  )
}
