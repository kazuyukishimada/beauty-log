'use client'

import { useState } from 'react'
import { TreatmentRecordsSection } from './treatment-records/treatment-records-section'
import { RemindersSection } from './reminders/reminders-section'
import { SalonsSection } from './salons/salons-section'

interface Salon {
  id: string
  name: string
  category: string
  phone: string | null
  address: string | null
  url: string | null
  memo: string | null
}

interface BeautyTreatment {
  id: string
  salon_id: string | null
  treatment_date: string
  category: string
  menu: string
  amount: number | null
  satisfaction: number | null
  memo: string | null
  next_reservation_date: string | null
}

interface TreatmentReminder {
  id: string
  salon_id: string | null
  title: string
  category: string
  reservation_date: string
  memo: string | null
  is_done: boolean
  notify_by_email: boolean
  notified_at: string | null
}

interface BeautyTreatmentsClientProps {
  initialTreatments: BeautyTreatment[]
  initialReminders: TreatmentReminder[]
  initialSalons: Salon[]
}

export default function BeautyTreatmentsClient({
  initialTreatments,
  initialReminders,
  initialSalons,
}: BeautyTreatmentsClientProps) {
  const [salons, setSalons] = useState<Salon[]>(initialSalons)

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">美容施術履歴</h1>

      {/* リマインダー */}
      <RemindersSection
        initialReminders={initialReminders}
        salons={salons}
      />

      {/* 施術記録 */}
      <TreatmentRecordsSection
        initialTreatments={initialTreatments}
        salons={salons}
      />

      {/* サロン管理 */}
      <SalonsSection
        initialSalons={initialSalons}
        onSalonsChange={setSalons}
      />
    </div>
  )
}
