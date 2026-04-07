import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getBeautyTreatments } from '@/app/actions/beauty-treatment'
import { getTreatmentReminders } from '@/app/actions/treatment-reminder'
import { getSalons } from '@/app/actions/salon'
import BeautyTreatmentsClient from './beauty-treatments-client'

export default async function BeautyTreatmentsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [initialTreatments, initialReminders, initialSalons] = await Promise.all([
    getBeautyTreatments(),
    getTreatmentReminders(),
    getSalons(),
  ])

  return (
    <BeautyTreatmentsClient
      initialTreatments={initialTreatments}
      initialReminders={initialReminders}
      initialSalons={initialSalons}
    />
  )
}
