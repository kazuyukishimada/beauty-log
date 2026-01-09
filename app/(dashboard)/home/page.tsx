import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getDailyLogsByMonth } from './actions'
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

  // 今月のログ日付を取得
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const initialLogDates = await getDailyLogsByMonth(year, month)

  return <HomeClient userId={user.id} initialLogDates={initialLogDates} />
}
