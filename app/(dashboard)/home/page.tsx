import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getDailyLogsByMonth } from '@/app/actions/daily-log'
import { getUserCheckItems } from '@/app/actions/check-items'
import { getBeautyExpensesByMonth } from '@/app/actions/beauty-expense'
import { getUserAllergens } from '@/app/actions/allergen'
import { getCosmeticProducts } from '@/app/actions/cosmetic-product'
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

  // 今月のログ日付・チェック項目・美容代・アレルゲン設定を取得
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const [initialLogDates, initialUserCheckItems, initialExpenses, initialUserAllergens, initialActiveProducts] = await Promise.all([
    getDailyLogsByMonth(year, month),
    getUserCheckItems(),
    getBeautyExpensesByMonth(year, month),
    getUserAllergens(),
    getCosmeticProducts(true),  // 使用中製品のみ
  ])

  return (
    <HomeClient
      initialLogDates={initialLogDates}
      initialUserCheckItems={initialUserCheckItems}
      initialExpenses={initialExpenses}
      initialUserAllergens={initialUserAllergens}
      initialActiveProducts={initialActiveProducts}
      currentYear={year}
      currentMonth={month}
    />
  )
}
