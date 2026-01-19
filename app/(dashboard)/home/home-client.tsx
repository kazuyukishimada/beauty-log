'use client'

import { useState, useRef, useEffect } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import DailyLogForm from './daily-log-form'
import { getDailyLog, getDailyLogsByMonth, updateRoutineChecklist, getCheckItems, getTodayCompletionRate } from './actions'
import { cn } from '@/lib/utils'

interface HomeClientProps {
  initialLogDates?: string[]
}

interface CheckItem {
  id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

// 円グラフコンポーネント
const CircularProgress = ({ rate }: { rate: number }) => {
  const [size, setSize] = useState(100)
  
  useEffect(() => {
    const updateSize = () => {
      setSize(window.innerWidth >= 768 ? 120 : 100)
    }
    
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])
  
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (rate / 100) * circumference

  // 達成率に応じて色を変更
  const getColor = () => {
    if (rate >= 80) return 'stroke-green-500'
    if (rate >= 50) return 'stroke-yellow-500'
    return 'stroke-red-500'
  }

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* 背景の円 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200 dark:text-gray-700"
        />
        {/* プログレスバーの円 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={getColor()}
          style={{
            transition: 'stroke-dashoffset 0.5s ease-in-out',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl md:text-2xl font-bold">{rate}%</span>
      </div>
    </div>
  )
}

export default function HomeClient({ initialLogDates = [] }: HomeClientProps) {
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
  const [completionRate, setCompletionRate] = useState<{
    completionRate: number
    checkedCount: number
    totalCount: number
  } | null>(null)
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

  // 達成率を取得
  useEffect(() => {
    const loadCompletionRate = async () => {
      const rate = await getTodayCompletionRate()
      if (rate && !('error' in rate)) {
        setCompletionRate(rate)
      }
    }
    
    loadCompletionRate()
  }, [])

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
      
      // 達成率を再取得（本日のデータのみ）
      const today = format(new Date(), 'yyyy-MM-dd')
      if (targetDate === today) {
        const rate = await getTodayCompletionRate()
        if (rate && !('error' in rate)) {
          setCompletionRate(rate)
        }
      }
      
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
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row gap-4 w-full">
        {/* チェックリスト */}
        <Card className="w-full md:w-2/3">
          <CardHeader>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
              <div>
                <CardTitle className="text-lg md:text-xl">チェックリスト</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  {getChecklistDescription()}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={() => setRoutineType(routineType === 'morning' ? 'evening' : 'morning')}
              >
                {routineType === 'morning' ? '夜ケアに切替' : '朝ケアに切替'}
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
                    className="text-xs md:text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {item.label}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 達成率 */}
        <Card className="w-full md:w-1/3">
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">達成率</CardTitle>
            <CardDescription className="text-xs md:text-sm">今日の朝と夜のチェックリスト</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center gap-4 py-4">
              {completionRate ? (
                <>
                  <div className="relative">
                    <CircularProgress rate={completionRate.completionRate} />
                  </div>
                  <div className="text-center text-xs md:text-sm text-muted-foreground">
                    <div>
                      {completionRate.checkedCount} / {completionRate.totalCount} 項目完了
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-xs md:text-sm text-muted-foreground">読み込み中...</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* カレンダー */}
      <Card className="w-full">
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
