'use client'

import { useState } from 'react'
import { ChecklistSection } from './checklist/checklist-section'
import { CompletionRateCard } from './completion/completion-rate-card'
import { DailyLogSection } from './daily-log/daily-log-section'

interface HomeClientProps {
  initialLogDates?: string[]
  initialUserCheckItems?: {
    id: string
    master_item_id: string
    label: string
    category: 'morning' | 'night'
    sort_order: number
  }[]
}

export default function HomeClient({
  initialLogDates = [],
  initialUserCheckItems = [],
}: HomeClientProps) {
  const [completionRateVersion, setCompletionRateVersion] = useState(0)

  const handleCompletionRateChange = () => {
    setCompletionRateVersion((prev) => prev + 1)
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row gap-4 w-full">
        <ChecklistSection
          initialUserCheckItems={initialUserCheckItems}
          onCompletionRateChange={handleCompletionRateChange}
        />
        <CompletionRateCard version={completionRateVersion} />
      </div>

      <DailyLogSection initialLogDates={initialLogDates} />
    </div>
  )
}

