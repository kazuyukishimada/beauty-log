'use client'

import { useState, useEffect, useRef } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import DailyLogForm from './daily-log-form'
import { getDailyLog, getDailyLogsByMonth } from '@/app/actions/daily-log'
import { BeautyExpenseSection } from '../beauty-expense/beauty-expense-section'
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

interface DailyLogSectionProps {
  initialLogDates?: string[]
  initialExpenses?: BeautyExpense[]
  currentMonth?: number
  userAllergens?: AllergenItem[]
  activeProducts?: CosmeticProduct[]
}

function getCacheKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}`
}

export function DailyLogSection({
  initialLogDates = [],
  initialExpenses = [],
  currentMonth: initialMonthNum,
  userAllergens = [],
  activeProducts = [],
}: DailyLogSectionProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [logDates, setLogDates] = useState<string[]>(initialLogDates)
  const [selectedLogData, setSelectedLogData] = useState<{
    face_condition_score: number | null
    hair_condition_score: number | null
    face_items: string[]
    hair_items: string[]
    memo: string | null
    skin_conditions: string[]
    skin_comment: string | null
    water_intake_ml: number | null
    sleep_hours: number | null
    sleep_quality: number | null
    diet_memo: string | null
    menstrual_day: number | null
    weather: string | null
    temperature: number | null
    humidity: number | null
    allergy_checks: string[]
  } | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  // プリフェッチ用キャッシュ（refで管理し、レンダリングに影響しない）
  const logDatesCacheRef = useRef<Record<string, string[]>>({
    [getCacheKey(new Date())]: initialLogDates,
  })

  const prefetchAdjacentMonths = (date: Date) => {
    const prev = new Date(date.getFullYear(), date.getMonth() - 1, 1)
    const next = new Date(date.getFullYear(), date.getMonth() + 1, 1)
    const toFetch: [string, Date][] = []
    const prevKey = getCacheKey(prev)
    const nextKey = getCacheKey(next)
    if (!logDatesCacheRef.current[prevKey]) toFetch.push([prevKey, prev])
    if (!logDatesCacheRef.current[nextKey]) toFetch.push([nextKey, next])

    if (toFetch.length > 0) {
      Promise.all(
        toFetch.map(([, d]) =>
          getDailyLogsByMonth(d.getFullYear(), d.getMonth() + 1).catch(() => [] as string[])
        )
      ).then((results) => {
        toFetch.forEach(([key], i) => {
          logDatesCacheRef.current[key] = results[i]
        })
      })
    }
  }

  // 初回マウント時に前後の月をプリフェッチ
  useEffect(() => {
    prefetchAdjacentMonths(new Date())
  }, [])

  const handleDateSelect = async (date: Date | undefined) => {
    if (!date) return

    setSelectedDate(date)
    setIsFormOpen(true)

    // 選択した日のデータを取得
    const dateStr = format(date, 'yyyy-MM-dd')
    const logData = await getDailyLog(dateStr)

    if (logData) {
      setSelectedLogData({
        face_condition_score: logData.face_condition_score ?? null,
        hair_condition_score: logData.hair_condition_score ?? null,
        face_items: logData.face_items || [],
        hair_items: logData.hair_items || [],
        memo: logData.memo,
        skin_conditions: logData.skin_conditions || [],
        skin_comment: logData.skin_comment ?? null,
        water_intake_ml: logData.water_intake_ml ?? null,
        sleep_hours: logData.sleep_hours ?? null,
        sleep_quality: logData.sleep_quality ?? null,
        diet_memo: logData.diet_memo ?? null,
        menstrual_day: logData.menstrual_day ?? null,
        weather: logData.weather ?? null,
        temperature: logData.temperature ?? null,
        humidity: logData.humidity ?? null,
        allergy_checks: logData.allergy_checks || [],
      })
    } else {
      setSelectedLogData(null)
    }
  }

  const handleFormClose = () => {
    setIsFormOpen(false)
    setSelectedDate(null)
    setSelectedLogData(null)
  }

  const handleFormSave = async () => {
    // 保存後にカレンダーの記録済み日付を再取得
    const key = getCacheKey(currentMonth)
    const dates = await getDailyLogsByMonth(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    logDatesCacheRef.current[key] = dates
    setLogDates(dates)
  }

  const handleMonthChange = async (date: Date) => {
    setCurrentMonth(date)
    const key = getCacheKey(date)

    if (logDatesCacheRef.current[key]) {
      // キャッシュにある場合は即座に反映
      setLogDates(logDatesCacheRef.current[key])
    } else {
      // キャッシュにない場合はフェッチ（古いデータをクリアしてから取得）
      setLogDates([])
      const dates = await getDailyLogsByMonth(date.getFullYear(), date.getMonth() + 1)
      logDatesCacheRef.current[key] = dates
      setLogDates(dates)
    }

    // 新しい月の前後をプリフェッチ
    prefetchAdjacentMonths(date)
  }

  // カレンダーの日付に記録があるかチェック
  const isDateLogged = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return logDates.includes(dateStr)
  }

  const currentYear = currentMonth.getFullYear()
  const currentMonthNum = initialMonthNum ?? currentMonth.getMonth() + 1

  return (
    <>
      {/* カレンダー（メイン・フル幅） */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">記録</CardTitle>
          <CardDescription className="text-xs md:text-sm">
            日付を選択してください
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            selected={selectedDate || undefined}
            onSelect={handleDateSelect}
            onMonthChange={handleMonthChange}
            modifiers={{
              logged: (date) => isDateLogged(date),
            }}
            modifiersClassNames={{
              logged: 'bg-sky-200 border-sky-300 rounded-md',
            }}
            className="rounded-md border w-full"
          />
        </CardContent>
      </Card>

      {/* 美容代記録（今月分の最新10件） */}
      <BeautyExpenseSection
        initialExpenses={initialExpenses}
        currentYear={currentYear}
        currentMonth={currentMonthNum}
        maxItems={10}
      />

      {/* 日記入力フォーム（中央モーダル） */}
      {isFormOpen && selectedDate && (
        <>
          {/* オーバーレイ */}
          <div
            className="fixed inset-0 bg-black/50 z-40 transition-opacity"
            onClick={handleFormClose}
          />
          {/* 中央配置モーダル */}
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg max-h-[90vh] overflow-y-auto px-4">
            <DailyLogForm
              selectedDate={selectedDate}
              initialData={selectedLogData}
              userAllergens={userAllergens}
              activeProducts={activeProducts}
              onClose={handleFormClose}
              onSave={handleFormSave}
            />
          </div>
        </>
      )}
    </>
  )
}

