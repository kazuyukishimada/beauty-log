'use client'

import { useState, useRef, useEffect } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import DailyLogForm from './daily-log-form'
import { getDailyLog, getDailyLogsByMonth, updateRoutineChecklist, getCheckItems } from './actions'
import { cn } from '@/lib/utils'

interface HomeClientProps {
  userId: string
  initialLogDates?: string[]
}

interface CheckItem {
  id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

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
  const [checkItems, setCheckItems] = useState<CheckItem[]>([])
  const [morningCheckedItems, setMorningCheckedItems] = useState<Set<string>>(new Set())
  const [eveningCheckedItems, setEveningCheckedItems] = useState<Set<string>>(new Set())
  const throttleTimerRef = useRef<NodeJS.Timeout | null>(null)
  const morningCheckedItemsRef = useRef<Set<string>>(new Set())
  const eveningCheckedItemsRef = useRef<Set<string>>(new Set())

  // 朝と夜のチェック項目を計算
  const morningCheckItems = checkItems.filter((item) => item.category === 'morning')
  const eveningCheckItems = checkItems.filter((item) => item.category === 'night')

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

      // チェックリストの状態を復元
      if (logData.checked_items) {
        const morningCheckedSet = new Set<string>(logData.checked_items.morning || [])
        setMorningCheckedItems(morningCheckedSet)
        morningCheckedItemsRef.current = morningCheckedSet

        const eveningCheckedSet = new Set<string>(logData.checked_items.evening || [])
        setEveningCheckedItems(eveningCheckedSet)
        eveningCheckedItemsRef.current = eveningCheckedSet
      } else {
        const emptySet = new Set<string>()
        setMorningCheckedItems(emptySet)
        setEveningCheckedItems(emptySet)
        morningCheckedItemsRef.current = emptySet
        eveningCheckedItemsRef.current = emptySet
      }
    } else {
      setSelectedLogData(null)
      // データがない場合は空のセットにリセット
      const emptySet = new Set<string>()
      setMorningCheckedItems(emptySet)
      setEveningCheckedItems(emptySet)
      morningCheckedItemsRef.current = emptySet
      eveningCheckedItemsRef.current = emptySet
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

  const currentCheckItems = routineType === 'morning' ? morningCheckItems : eveningCheckItems
  const currentCheckedItems = routineType === 'morning' ? morningCheckedItems : eveningCheckedItems

  // チェック項目を取得
  useEffect(() => {
    const loadCheckItems = async () => {
      const items = await getCheckItems()
      setCheckItems(items)
    }
    
    loadCheckItems()
  }, [])

  // 今日の日付のデータを取得してチェックリストの初期状態を復元
  useEffect(() => {
    const loadTodayChecklist = async () => {
      if (checkItems.length === 0) return // チェック項目が読み込まれるまで待つ
      
      const today = format(new Date(), 'yyyy-MM-dd')
      const logData = await getDailyLog(today)
      
      if (logData && logData.checked_items) {
        // 朝のチェック状態を復元
        const morningCheckedSet = new Set<string>(logData.checked_items.morning || [])
        setMorningCheckedItems(morningCheckedSet)
        morningCheckedItemsRef.current = morningCheckedSet

        // 夜のチェック状態を復元
        const eveningCheckedSet = new Set<string>(logData.checked_items.evening || [])
        setEveningCheckedItems(eveningCheckedSet)
        eveningCheckedItemsRef.current = eveningCheckedSet
      } else {
        const emptySet = new Set<string>()
        setMorningCheckedItems(emptySet)
        setEveningCheckedItems(emptySet)
        morningCheckedItemsRef.current = emptySet
        eveningCheckedItemsRef.current = emptySet
      }
    }
    
    loadTodayChecklist()
  }, [checkItems])

  // チェックボックスの変更ハンドラー（スロットリング付き）
  const handleCheckboxChange = (itemId: string, checked: boolean) => {
    if (routineType === 'morning') {
      setMorningCheckedItems((prev) => {
        const newSet = new Set(prev)
        if (checked) {
          newSet.add(itemId)
        } else {
          newSet.delete(itemId)
        }
        // refも更新
        morningCheckedItemsRef.current = newSet
        return newSet
      })
    } else {
      setEveningCheckedItems((prev) => {
        const newSet = new Set(prev)
        if (checked) {
          newSet.add(itemId)
        } else {
          newSet.delete(itemId)
        }
        // refも更新
        eveningCheckedItemsRef.current = newSet
        return newSet
      })
    }

    // 既存のタイマーをクリア
    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current)
    }

    // 新しいタイマーを設定（1秒後）
    throttleTimerRef.current = setTimeout(async () => {
      // refから最新の状態を取得
      const currentMorningCheckedItems = morningCheckedItemsRef.current
      const currentEveningCheckedItems = eveningCheckedItemsRef.current
      
      // カレンダーで選択した日付がある場合はその日付、ない場合は今日の日付
      const targetDate = selectedDate 
        ? format(selectedDate, 'yyyy-MM-dd')
        : format(new Date(), 'yyyy-MM-dd')
      
      // 項目IDの配列に変換
      const morningItemIds = Array.from(currentMorningCheckedItems)
      const eveningItemIds = Array.from(currentEveningCheckedItems)
      
      await updateRoutineChecklist(targetDate, {
        morning: morningItemIds,
        evening: eveningItemIds,
      })
      
      throttleTimerRef.current = null
    }, 1000)
  }

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current)
      }
    }
  }, [])

  // チェックリストの説明文を生成
  const getChecklistDescription = () => {
    const today = new Date()
    const todayStr = format(today, 'yyyy-MM-dd')
    const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null
    
    const isToday = selectedDateStr === todayStr || !selectedDate
    
    if (isToday) {
      return routineType === 'morning' ? '今日の朝のスキンケア' : '今日の夜のスキンケア'
    } else {
      const dateStr = format(selectedDate!, 'yyyy年M月d日')
      return routineType === 'morning' 
        ? `${dateStr}の朝のスキンケア` 
        : `${dateStr}の夜のスキンケア`
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* チェックリスト */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>チェックリスト</CardTitle>
              <CardDescription>
                {getChecklistDescription()}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              onClick={() => setRoutineType(routineType === 'morning' ? 'evening' : 'morning')}
            >
              {routineType === 'morning' ? '朝ケア' : '夜ケア'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {currentCheckItems.map((item) => (
              <div key={item.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`${routineType}-${item.id}`}
                  checked={currentCheckedItems.has(item.id)}
                  onCheckedChange={(checked) => handleCheckboxChange(item.id, checked === true)}
                />
                <label
                  htmlFor={`${routineType}-${item.id}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {item.label}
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
              logged: 'bg-sky-200 border-sky-300',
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
