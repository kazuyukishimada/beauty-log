'use client'

import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { Checkbox } from '@/components/ui/checkbox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUserCheckItems } from '@/app/actions/check-items'
import { getCheckLogs, updateCheckLogs } from '@/app/actions/check-logs'

interface CheckItem {
  id: string
  master_item_id: string
  label: string
  category: 'morning' | 'night'
  sort_order: number
}

interface ChecklistSectionProps {
  initialUserCheckItems?: CheckItem[]
  onCompletionRateChange?: () => void
}

export function ChecklistSection({
  initialUserCheckItems = [],
  onCompletionRateChange,
}: ChecklistSectionProps) {
  const [routineType, setRoutineType] = useState<'morning' | 'evening'>('morning')
  const [checkItems, setCheckItems] = useState<CheckItem[]>(initialUserCheckItems)
  const [morningCheckedItems, setMorningCheckedItems] = useState<Set<string>>(new Set())
  const [eveningCheckedItems, setEveningCheckedItems] = useState<Set<string>>(new Set())
  const throttleTimerRef = useRef<NodeJS.Timeout | null>(null)
  const morningCheckedItemsRef = useRef<Set<string>>(new Set())
  const eveningCheckedItemsRef = useRef<Set<string>>(new Set())

  // チェック項目を取得
  useEffect(() => {
    const loadCheckItems = async () => {
      const items = await getUserCheckItems()
      setCheckItems(items)
    }

    if (initialUserCheckItems.length === 0) {
      loadCheckItems()
    }
  }, [initialUserCheckItems.length])

  // 今日のチェックログを取得
  useEffect(() => {
    const loadTodayCheckLogs = async () => {
      if (checkItems.length === 0) return

      const today = format(new Date(), 'yyyy-MM-dd')
      const logs = await getCheckLogs(today)

      setMorningCheckedItems(new Set(logs.morning))
      setEveningCheckedItems(new Set(logs.evening))
      morningCheckedItemsRef.current = new Set(logs.morning)
      eveningCheckedItemsRef.current = new Set(logs.evening)
    }

    loadTodayCheckLogs()
  }, [checkItems])

  // チェックボックスの変更ハンドラー（スロットリング付き）
  const handleCheckboxChange = (masterItemId: string, checked: boolean) => {
    const today = new Date()

    if (routineType === 'morning') {
      setMorningCheckedItems((prev) => {
        const newSet = new Set(prev)
        if (checked) {
          newSet.add(masterItemId)
        } else {
          newSet.delete(masterItemId)
        }
        morningCheckedItemsRef.current = newSet
        return newSet
      })
    } else {
      setEveningCheckedItems((prev) => {
        const newSet = new Set(prev)
        if (checked) {
          newSet.add(masterItemId)
        } else {
          newSet.delete(masterItemId)
        }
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
      const currentMorningCheckedItems = morningCheckedItemsRef.current
      const currentEveningCheckedItems = eveningCheckedItemsRef.current

      const targetDate = format(today, 'yyyy-MM-dd')

      const morningItemIds = Array.from(currentMorningCheckedItems)
      const eveningItemIds = Array.from(currentEveningCheckedItems)

      const result = await updateCheckLogs(targetDate, {
        morning: morningItemIds,
        evening: eveningItemIds,
      })
      if (result && 'error' in result) {
        console.error('[ChecklistSection] updateCheckLogs error', result.error)
      } else if (onCompletionRateChange) {
        onCompletionRateChange()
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

  // 朝と夜のチェック項目を計算
  const morningCheckItems = checkItems.filter((item) => item.category === 'morning')
  const eveningCheckItems = checkItems.filter((item) => item.category === 'night')
  const currentCheckItems = routineType === 'morning' ? morningCheckItems : eveningCheckItems
  const currentCheckedItems = routineType === 'morning' ? morningCheckedItems : eveningCheckedItems

  return (
    <Card className="w-full md:w-2/3">
      <CardHeader>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0">
          <div>
            <CardTitle className="text-lg md:text-xl">チェックリスト</CardTitle>
            <CardDescription className="text-xs md:text-sm">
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
        {currentCheckItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            チェックリスト項目が設定されていません。設定画面で項目を選択してください。
          </p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {currentCheckItems.map((item) => (
              <div key={item.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`${routineType}-${item.id}`}
                  checked={currentCheckedItems.has(item.master_item_id)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(item.master_item_id, checked === true)
                  }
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
        )}
      </CardContent>
    </Card>
  )
}

