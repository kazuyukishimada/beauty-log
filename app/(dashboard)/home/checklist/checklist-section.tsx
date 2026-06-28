'use client'

import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { getUserCheckItems } from '@/app/actions/check-items'
import { getCheckLogs, updateCheckLogs } from '@/app/actions/check-logs'
import { cn } from '@/lib/utils'

// ─── ミニ円グラフ（ヘッダー右配置用）────────────────────────────
const MiniCircularProgress = ({ rate }: { rate: number }) => {
  const size = 44
  const strokeWidth = 4
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (rate / 100) * circumference
  const color =
    rate >= 80 ? '#1D9E75' : rate >= 50 ? '#EF9F27' : '#E24B4A'

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[11px] font-semibold tabular-nums">
          {Math.round(rate)}%
        </span>
      </div>
    </div>
  )
}

// ─── 型定義 ───────────────────────────────────────────────────────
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

// ─── メインコンポーネント ─────────────────────────────────────────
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

  // チェック変更ハンドラー（スロットリング付き）
  const handleCheckboxChange = (masterItemId: string, checked: boolean) => {
    const today = new Date()

    if (routineType === 'morning') {
      setMorningCheckedItems((prev) => {
        const next = new Set(prev)
        checked ? next.add(masterItemId) : next.delete(masterItemId)
        morningCheckedItemsRef.current = next
        return next
      })
    } else {
      setEveningCheckedItems((prev) => {
        const next = new Set(prev)
        checked ? next.add(masterItemId) : next.delete(masterItemId)
        eveningCheckedItemsRef.current = next
        return next
      })
    }

    if (throttleTimerRef.current) clearTimeout(throttleTimerRef.current)

    throttleTimerRef.current = setTimeout(async () => {
      const targetDate = format(today, 'yyyy-MM-dd')
      const result = await updateCheckLogs(targetDate, {
        morning: Array.from(morningCheckedItemsRef.current),
        evening: Array.from(eveningCheckedItemsRef.current),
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
      if (throttleTimerRef.current) clearTimeout(throttleTimerRef.current)
    }
  }, [])

  // 集計
  const morningCheckItems = checkItems.filter((item) => item.category === 'morning')
  const eveningCheckItems = checkItems.filter((item) => item.category === 'night')
  const currentCheckItems = routineType === 'morning' ? morningCheckItems : eveningCheckItems
  const currentCheckedItems = routineType === 'morning' ? morningCheckedItems : eveningCheckedItems

  const totalItems = morningCheckItems.length + eveningCheckItems.length
  const totalChecked = morningCheckedItems.size + eveningCheckedItems.size
  const completionRate = totalItems > 0 ? (totalChecked / totalItems) * 100 : 0

  const currentProgress =
    currentCheckItems.length > 0
      ? (currentCheckedItems.size / currentCheckItems.length) * 100
      : 0

  const progressColor =
    currentProgress >= 80
      ? 'bg-green-500'
      : currentProgress >= 50
      ? 'bg-yellow-500'
      : 'bg-red-400'

  return (
    <Card className="w-full">
      <CardHeader className="pb-0">
        {/* タイトル行 + 達成率グラフ */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">今日のルーティン</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {totalChecked} / {totalItems} 完了
            </p>
          </div>
          <MiniCircularProgress rate={completionRate} />
        </div>

        {/* タブ（朝ケア / 夜ケア） */}
        <div className="flex mt-3 border-b border-border">
          {(['morning', 'evening'] as const).map((type) => {
            const items = type === 'morning' ? morningCheckItems : eveningCheckItems
            const checked = type === 'morning' ? morningCheckedItems : eveningCheckedItems
            const isActive = routineType === type
            return (
              <button
                key={type}
                onClick={() => setRoutineType(type)}
                className={cn(
                  'flex-1 py-2 text-sm font-medium border-b-2 transition-colors',
                  isActive
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                {type === 'morning' ? '朝ケア' : '夜ケア'}
                {items.length > 0 && (
                  <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
                    {checked.size}/{items.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {currentCheckItems.length === 0 ? (
          <p className="text-sm text-muted-foreground px-4 py-4">
            チェックリスト項目が設定されていません。設定画面で項目を選択してください。
          </p>
        ) : (
          <>
            {/* チェックリスト行 */}
            <ul role="list">
              {currentCheckItems.map((item) => {
                const isChecked = currentCheckedItems.has(item.master_item_id)
                return (
                  <li key={item.id} className="border-b border-border last:border-b-0">
                    <label
                      htmlFor={`${routineType}-${item.id}`}
                      className="flex items-center gap-3 px-4 min-h-[52px] cursor-pointer hover:bg-muted/40 active:bg-muted/60 transition-colors"
                    >
                      {/* カスタム 24px チェックボックス */}
                      <div
                        className={cn(
                          'flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-150',
                          isChecked
                            ? 'bg-green-500 border-green-500'
                            : 'border-input bg-background'
                        )}
                        aria-hidden="true"
                      >
                        {isChecked && (
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                          >
                            <path
                              d="M2.5 7L5.5 10L11.5 4"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>

                      {/* ラベル */}
                      <span
                        className={cn(
                          'text-sm flex-1',
                          isChecked && 'text-muted-foreground line-through'
                        )}
                      >
                        {item.label}
                      </span>

                      {/* アクセシビリティ用の hidden input */}
                      <input
                        type="checkbox"
                        id={`${routineType}-${item.id}`}
                        className="sr-only"
                        checked={isChecked}
                        onChange={(e) =>
                          handleCheckboxChange(item.master_item_id, e.target.checked)
                        }
                      />
                    </label>
                  </li>
                )
              })}
            </ul>

            {/* プログレスバー */}
            <div className="px-4 py-3">
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-500', progressColor)}
                  style={{ width: `${currentProgress}%` }}
                />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
