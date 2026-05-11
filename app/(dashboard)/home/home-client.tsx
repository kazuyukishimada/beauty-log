'use client'

import { useState } from 'react'
import { ChecklistSection } from './checklist/checklist-section'
import { CompletionRateCard } from './completion/completion-rate-card'
import { DailyLogSection } from './daily-log/daily-log-section'
import OnboardingModal from '@/components/onboarding-modal'

interface BeautyExpense {
  id: string
  expense_date: string
  category: string
  amount: number
  memo: string | null
}

interface AllergenItem {
  allergen_id: string
  name: string
}

interface HomeClientProps {
  initialLogDates?: string[]
  initialUserCheckItems?: {
    id: string
    master_item_id: string
    label: string
    category: 'morning' | 'night'
    sort_order: number
  }[]
  initialExpenses?: BeautyExpense[]
  initialUserAllergens?: AllergenItem[]
  currentYear?: number
  currentMonth?: number
}

export default function HomeClient({
  initialLogDates = [],
  initialUserCheckItems = [],
  initialExpenses = [],
  initialUserAllergens = [],
  currentYear,
  currentMonth,
}: HomeClientProps) {
  const [completionRateVersion, setCompletionRateVersion] = useState(0)

  const now = new Date()
  const year = currentYear ?? now.getFullYear()
  const month = currentMonth ?? (now.getMonth() + 1)

  const handleCompletionRateChange = () => {
    setCompletionRateVersion((prev) => prev + 1)
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <OnboardingModal />
      <div className="flex flex-col md:flex-row gap-4 w-full">
        <ChecklistSection
          initialUserCheckItems={initialUserCheckItems}
          onCompletionRateChange={handleCompletionRateChange}
        />
        <CompletionRateCard version={completionRateVersion} />
      </div>

      <DailyLogSection
        initialLogDates={initialLogDates}
        initialExpenses={initialExpenses}
        currentMonth={month}
        userAllergens={initialUserAllergens}
      />
    </div>
  )
}

