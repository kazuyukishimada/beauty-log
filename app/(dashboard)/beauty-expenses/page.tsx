import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getAllBeautyExpenses } from '@/app/actions/beauty-expense'
import BeautyExpensesClient from './beauty-expenses-client'

export default async function BeautyExpensesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const expenses = await getAllBeautyExpenses()

  return <BeautyExpensesClient initialExpenses={expenses} />
}
