'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import DailyLogForm from './daily-log-form'
import { getDailyLog, getDailyLogsByMonth } from './actions'
import { cn } from '@/lib/utils'

interface HomeClientProps {
  userId: string
  initialLogDates?: string[]
}

const MORNING_ROUTINE = ['洗顔', '化粧水', '乳液', '日焼け止め']
const EVENING_ROUTINE = ['クレンジング', '洗顔', '化粧水', '乳液', 'クリーム']

export default function HomeClient({ userId, initialLogDates = [] }: HomeClientProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [logDates, setLogDates] = useState<string[]>(initialLogDates)
  const [selectedLogData, setSelectedLogData] = useState<{
    face_condition_score: number | null
    hair_condition_score: number | null
    face_items: string[]
    hair_items: string[]
    memo: string | null
  } | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [routineType, setRoutineType] = useState<'morning' | 'evening'>('morning')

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
    // 保存後にデータを再取得
    await refreshMonthData()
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
        })
      }
    }
  }

  const refreshMonthData = async () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth() + 1
    const dates = await getDailyLogsByMonth(year, month)
    setLogDates(dates)
  }

  const handleMonthChange = async (date: Date) => {
    setCurrentMonth(date)
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const dates = await getDailyLogsByMonth(year, month)
    setLogDates(dates)
  }

  // カレンダーの日付に記録があるかチェック
  const isDateLogged = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return logDates.includes(dateStr)
  }

  const currentRoutine = routineType === 'morning' ? MORNING_ROUTINE : EVENING_ROUTINE

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* チェックリスト */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>チェックリスト</CardTitle>
              <CardDescription>
                {routineType === 'morning' ? '今日の朝のスキンケア' : '今日の夜のスキンケア'}
              </CardDescription>
            </div>
            <ToggleGroup
              type="single"
              value={routineType}
              onValueChange={(value) => {
                if (value === 'morning' || value === 'evening') {
                  setRoutineType(value)
                }
              }}
            >
              <ToggleGroupItem value="morning">朝ケア</ToggleGroupItem>
              <ToggleGroupItem value="evening">夜ケア</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {currentRoutine.map((item) => (
              <div key={item} className="flex items-center space-x-2">
                <Checkbox id={`${routineType}-${item}`} />
                <label
                  htmlFor={`${routineType}-${item}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {item}
                </label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* カレンダー */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>記録</CardTitle>
          <CardDescription>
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
              logged: 'bg-primary/20 border-primary',
            }}
            className="rounded-md border w-full"
          />
        </CardContent>
      </Card>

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
    </div>
  )
}
