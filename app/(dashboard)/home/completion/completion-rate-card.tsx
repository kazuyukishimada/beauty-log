'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getTodayCompletionRate } from '@/app/actions/check-logs'

interface CompletionRateCardProps {
  version?: number
}

// 円グラフコンポーネント
const CircularProgress = ({ rate }: { rate: number }) => {
  const [size, setSize] = useState(100)
  const [displayRate, setDisplayRate] = useState(0)

  useEffect(() => {
    const updateSize = () => {
      setSize(window.innerWidth >= 768 ? 120 : 100)
    }

    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  useEffect(() => {
    // マウント後に目標値へアニメーション
    const timer = setTimeout(() => {
      setDisplayRate(rate)
    }, 50)
    return () => clearTimeout(timer)
  }, [rate])

  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayRate / 100) * circumference

  // 達成率に応じて色を変更
  const getColor = () => {
    if (displayRate >= 80) return 'stroke-green-500'
    if (displayRate >= 50) return 'stroke-yellow-500'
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
        <span className="text-xl md:text-2xl font-bold">{Math.round(displayRate)}%</span>
      </div>
    </div>
  )
}

export function CompletionRateCard({ version = 0 }: CompletionRateCardProps) {
  const [completionRate, setCompletionRate] = useState<{
    completionRate: number
    checkedCount: number
    totalCount: number
  } | null>(null)

  useEffect(() => {
    const loadCompletionRate = async () => {
      const today = format(new Date(), 'yyyy-MM-dd')
      const rate = await getTodayCompletionRate(today)
      if (!rate) return

      if ('error' in rate) {
        console.error('[CompletionRateCard] getTodayCompletionRate error', rate.error)
        // エラー時は 0% 表示にフォールバック
        setCompletionRate({
          completionRate: 0,
          checkedCount: 0,
          totalCount: 0,
        })
        return
      }

      setCompletionRate(rate)
    }

    loadCompletionRate()
  }, [version])

  return (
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
  )
}

