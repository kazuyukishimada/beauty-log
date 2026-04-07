'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import DailyLogForm from '../daily-log-form'
import { getDailyLog, getDailyLogsByMonth } from '@/app/actions/daily-log'
import { BeautyExpenseSection } from '../beauty-expense/beauty-expense-section'

interface BeautyExpense {
  id: string
  expense_date: string
  category: string
  amount: number
  memo: string | null
}

interface DailyLogSectionProps {
  initialLogDates?: string[]
  initialExpenses?: BeautyExpense[]
  currentMonth?: number
}

export function DailyLogSection({
  initialLogDates = [],
  initialExpenses = [],
  currentMonth: initialMonthNum,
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
  } | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())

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

  const refreshMonthData = async (baseDate: Date) => {
    const year = baseDate.getFullYear()
    const month = baseDate.getMonth() + 1
    const dates = await getDailyLogsByMonth(year, month)
    setLogDates(dates)
  }

  const handleFormSave = async () => {
    // 保存後にデータを再取得
    await refreshMonthData(currentMonth)
    // 選択した日のデータも再取得
    if (selectedDate) {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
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
        })
      }
    }
  }

  const handleMonthChange = async (date: Date) => {
    setCurrentMonth(date)
    await refreshMonthData(date)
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
      <div className="flex flex-col md:flex-row gap-4 w-full">
        {/* 左: 美容代フォーム */}
        <div className="w-full md:w-1/2">
          <BeautyExpenseSection
            initialExpenses={initialExpenses}
            currentYear={currentYear}
            currentMonth={currentMonthNum}
          />
        </div>

        {/* 右: カレンダー */}
        <Card className="w-full md:w-1/2">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">記録</CardTitle>
          <CardDescription className="text-xs md:text-sm">
            日付を選択してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate || undefined}
            onSelect={handleDateSelect}
            onMonthChange={handleMonthChange}
            modifiers={{
              logged: (date) => isDateLogged(date),
            }}
            modifiersClassNames={{
              logged: 'bg-sky-200 border-sky-300',
            }}
            className="rounded-md border w-full"
          />
        </CardContent>
        </Card>
      </div>

      {/* 日記入力フォーム（スライドイン） */}
      {isFormOpen && selectedDate && (
        <>
          {/* オーバーレイ */}
          <div
            className="fixed inset-0 bg-black/50 z-40 transition-opacity"
            onClick={handleFormClose}
          />
          {/* スライドインするフォーム */}
          <div
            className={cn(
              'fixed right-0 top-0 h-full w-full max-w-md bg-background z-50 shadow-lg transition-transform duration-300 ease-in-out overflow-y-auto',
              isFormOpen ? 'translate-x-0' : 'translate-x-full'
            )}
          >
            <DailyLogForm
              selectedDate={selectedDate}
              initialData={selectedLogData}
              onClose={handleFormClose}
              onSave={handleFormSave}
            />
          </div>
        </>
      )}
    </>
  )
}

