'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { getTodayCompletionRate, getWeeklyCompletionRates } from '@/app/actions/check-logs'

interface CompletionRateCardProps {
  version?: number
}

// ─── 円グラフ ───────────────────────────────────────────────────
const CircularProgress = ({ rate }: { rate: number }) => {
  const [displayRate, setDisplayRate] = useState(0)
  const size = 100
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayRate / 100) * circumference

  useEffect(() => {
    const timer = setTimeout(() => setDisplayRate(rate), 50)
    return () => clearTimeout(timer)
  }, [rate])

  const getColor = () => {
    if (displayRate >= 80) return 'stroke-green-500'
    if (displayRate >= 50) return 'stroke-yellow-500'
    return 'stroke-red-500'
  }

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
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
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={getColor()}
          style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold">{Math.round(displayRate)}%</span>
      </div>
    </div>
  )
}

// ─── 週次トレンド バーチャート ────────────────────────────────────
const WeeklyTrendChart = ({ data }: { data: { date: string; rate: number }[] }) => {
  const maxH = 36 // バー最大高さ (px)

  const getBarColor = (rate: number) => {
    if (rate >= 80) return 'bg-green-400'
    if (rate >= 50) return 'bg-yellow-400'
    if (rate === 0) return 'bg-muted'
    return 'bg-red-400'
  }

  return (
    <div className="w-full">
      <p className="text-xs text-muted-foreground mb-2">過去7日間の達成率</p>
      <div className="flex items-end justify-between gap-1">
        {data.map(({ date, rate }) => {
          const barH = Math.max(rate > 0 ? 4 : 2, Math.round((rate / 100) * maxH))
          const label = format(new Date(date + 'T00:00:00'), 'E', { locale: ja })
          return (
            <div key={date} className="flex flex-col items-center gap-1 flex-1">
              <span className="text-[9px] text-muted-foreground">{rate > 0 ? `${Math.round(rate)}%` : ''}</span>
              <div
                className={`w-full rounded-sm transition-all ${getBarColor(rate)}`}
                style={{ height: `${barH}px` }}
                title={`${date}: ${Math.round(rate)}%`}
              />
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── ローディング Skeleton ────────────────────────────────────────
const CompletionRateSkeleton = () => (
  <div className="flex flex-col items-center gap-4 py-2">
    <Skeleton className="h-[100px] w-[100px] rounded-full" />
    <Skeleton className="h-3 w-24 rounded" />
    <div className="w-full space-y-1.5">
      <Skeleton className="h-3 w-28 rounded" />
      <div className="flex items-end justify-between gap-1">
        {[18, 28, 14, 32, 22, 30, 16].map((h, i) => (
          <Skeleton
            key={i}
            className="flex-1 rounded-sm"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
    </div>
  </div>
)

// ─── メインコンポーネント ─────────────────────────────────────────
export function CompletionRateCard({ version = 0 }: CompletionRateCardProps) {
  const [completionRate, setCompletionRate] = useState<{
    completionRate: number
    checkedCount: number
    totalCount: number
  } | null>(null)
  const [weeklyData, setWeeklyData] = useState<{ date: string; rate: number }[] | null>(null)

  useEffect(() => {
    const load = async () => {
      setCompletionRate(null)
      setWeeklyData(null)

      const today = format(new Date(), 'yyyy-MM-dd')
      const [rate, weekly] = await Promise.all([
        getTodayCompletionRate(today),
        getWeeklyCompletionRates(),
      ])

      if (!rate) return
      if ('error' in rate) {
        setCompletionRate({ completionRate: 0, checkedCount: 0, totalCount: 0 })
      } else {
        setCompletionRate(rate)
      }

      setWeeklyData(weekly)
    }

    load()
  }, [version])

  const isLoaded = completionRate !== null && weeklyData !== null

  return (
    <Card className="w-full md:w-1/3">
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">達成率</CardTitle>
        <CardDescription className="text-xs md:text-sm">今日の朝と夜のチェックリスト</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoaded ? (
          <div className="flex flex-col items-center gap-4">
            <CircularProgress rate={completionRate.completionRate} />
            <p className="text-xs text-muted-foreground">
              {completionRate.checkedCount} / {completionRate.totalCount} 項目完了
            </p>
            <WeeklyTrendChart data={weeklyData} />
          </div>
        ) : (
          <CompletionRateSkeleton />
        )}
      </CardContent>
    </Card>
  )
}
