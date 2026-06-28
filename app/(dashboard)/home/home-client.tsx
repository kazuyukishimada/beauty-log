'use client'

import { ChecklistSection } from './checklist/checklist-section'
import { DailyLogSection } from './daily-log/daily-log-section'
import OnboardingModal from '@/components/onboarding-modal'
import type { CosmeticProduct } from '@/types/cosmetic-product'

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
  initialActiveProducts?: CosmeticProduct[]
  currentYear?: number
  currentMonth?: number
}

export default function HomeClient({
  initialLogDates = [],
  initialUserCheckItems = [],
  initialExpenses = [],
  initialUserAllergens = [],
  initialActiveProducts = [],
  currentYear: _currentYear,
  currentMonth,
}: HomeClientProps) {
  const now = new Date()
  const month = currentMonth ?? (now.getMonth() + 1)

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <OnboardingModal />
      <ChecklistSection initialUserCheckItems={initialUserCheckItems} />

      <DailyLogSection
        initialLogDates={initialLogDates}
        initialExpenses={initialExpenses}
        currentMonth={month}
        userAllergens={initialUserAllergens}
        activeProducts={initialActiveProducts}
      />
    </div>
  )
}

