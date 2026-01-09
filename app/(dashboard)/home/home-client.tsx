'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import DailyLogForm from './daily-log-form'
import { getDailyLog, getDailyLogsByMonth } from './actions'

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
    condition_score: number | null
    extra_items: string[]
    memo: string | null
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
        condition_score: logData.condition_score,
        extra_items: logData.extra_items || [],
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
          condition_score: logData.condition_score,
          extra_items: logData.extra_items || [],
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* ルーティンチェックリスト */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>朝のケア</CardTitle>
            <CardDescription>今日の朝のスキンケアルーティン</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {MORNING_ROUTINE.map((item) => (
              <div key={item} className="flex items-center space-x-2">
                <Checkbox id={`morning-${item}`} />
                <label
                  htmlFor={`morning-${item}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {item}
                </label>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>夜のケア</CardTitle>
            <CardDescription>今日の夜のスキンケアルーティン</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {EVENING_ROUTINE.map((item) => (
              <div key={item} className="flex items-center space-x-2">
                <Checkbox id={`evening-${item}`} />
                <label
                  htmlFor={`evening-${item}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {item}
                </label>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* カレンダーと入力フォーム */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>カレンダー</CardTitle>
            <CardDescription>日記を記録した日を確認</CardDescription>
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
              className="rounded-md border"
            />
          </CardContent>
        </Card>

        {/* 入力フォーム */}
        <div className="lg:sticky lg:top-6 lg:h-fit">
          {isFormOpen && selectedDate ? (
            <DailyLogForm
              selectedDate={selectedDate}
              initialData={selectedLogData}
              onClose={handleFormClose}
              onSave={handleFormSave}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>日記を記録</CardTitle>
                <CardDescription>
                  カレンダーから日付を選択して記録を開始
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  カレンダーから日付をクリックすると、入力フォームが表示されます。
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
