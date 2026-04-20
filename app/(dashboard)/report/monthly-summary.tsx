'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { MonthlySummaryData } from '@/types/report'
import { Sparkles, Scissors, CheckCircle, Wallet, CalendarDays, Droplets, Moon, AlertCircle } from 'lucide-react'

interface MonthlySummaryProps {
  data: MonthlySummaryData
}

export function MonthlySummary({ data }: MonthlySummaryProps) {
  const hasAnyData =
    data.avgFaceScore !== null ||
    data.avgHairScore !== null ||
    data.avgCompletionRate !== null ||
    data.totalExpense > 0 ||
    data.loggedDays > 0

  if (!hasAnyData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">月間サマリー</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">データがありません</p>
        </CardContent>
      </Card>
    )
  }

  // 達成率に応じた色
  const getCompletionColor = (rate: number) => {
    if (rate >= 80) return 'text-green-500'
    if (rate >= 50) return 'text-yellow-500'
    return 'text-red-500'
  }

  // スコアに応じた色（1-10スケール）
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-500'
    if (score >= 5) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">月間サマリー</CardTitle>
      </CardHeader>
      <CardContent>
        {/* メインスタッツ */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          {/* 肌平均スコア */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <Sparkles className="w-5 h-5 text-pink-500" />
            <span className="text-xs text-muted-foreground">肌スコア平均</span>
            <span className={`text-lg sm:text-2xl font-bold ${data.avgFaceScore !== null ? getScoreColor(data.avgFaceScore) : ''}`}>
              {data.avgFaceScore !== null ? data.avgFaceScore : '-'}
            </span>
          </div>

          {/* 髪平均スコア */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <Scissors className="w-5 h-5 text-sky-500" />
            <span className="text-xs text-muted-foreground">髪スコア平均</span>
            <span className={`text-lg sm:text-2xl font-bold ${data.avgHairScore !== null ? getScoreColor(data.avgHairScore) : ''}`}>
              {data.avgHairScore !== null ? data.avgHairScore : '-'}
            </span>
          </div>

          {/* 達成率平均 */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-xs text-muted-foreground">達成率平均</span>
            <span className={`text-lg sm:text-2xl font-bold ${data.avgCompletionRate !== null ? getCompletionColor(data.avgCompletionRate) : ''}`}>
              {data.avgCompletionRate !== null ? `${data.avgCompletionRate}%` : '-'}
            </span>
          </div>

          {/* 合計支出 */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <Wallet className="w-5 h-5 text-orange-500" />
            <span className="text-xs text-muted-foreground">合計支出</span>
            <span className="text-lg sm:text-2xl font-bold truncate max-w-full">
              {data.totalExpense > 0 ? `¥${data.totalExpense.toLocaleString()}` : '-'}
            </span>
          </div>

          {/* 水分摂取量 */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <Droplets className="w-5 h-5 text-blue-500" />
            <span className="text-xs text-muted-foreground">水分摂取平均</span>
            <span className="text-lg sm:text-2xl font-bold truncate max-w-full">
              {data.avgWaterIntake !== null ? `${data.avgWaterIntake}ml` : '-'}
            </span>
          </div>

          {/* 睡眠時間 */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <Moon className="w-5 h-5 text-indigo-500" />
            <span className="text-xs text-muted-foreground">睡眠時間平均</span>
            <span className="text-lg sm:text-2xl font-bold">
              {data.avgSleepHours !== null ? `${data.avgSleepHours}h` : '-'}
            </span>
          </div>

          {/* 睡眠の質 */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <Moon className="w-5 h-5 text-violet-500" />
            <span className="text-xs text-muted-foreground">睡眠の質平均</span>
            <span className={`text-lg sm:text-2xl font-bold ${data.avgSleepQuality !== null ? getScoreColor(data.avgSleepQuality) : ''}`}>
              {data.avgSleepQuality !== null ? data.avgSleepQuality : '-'}
            </span>
          </div>

          {/* 記録日数 */}
          <div className="flex flex-col items-center gap-1 p-2 md:p-3 rounded-lg bg-muted/50 min-w-0">
            <CalendarDays className="w-5 h-5 text-purple-500" />
            <span className="text-xs text-muted-foreground">記録日数</span>
            <span className="text-lg sm:text-2xl font-bold">{data.loggedDays}日</span>
          </div>
        </div>

        {/* アイテム & 肌症状 */}
        {(data.topFaceItems.length > 0 || data.topHairItems.length > 0 || data.topSkinConditions.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.topFaceItems.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-pink-500" />
                  よく使うスキンケアアイテム
                </h4>
                <div className="space-y-1.5">
                  {data.topFaceItems.map((item, i) => (
                    <div key={item.item} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                        <span>{item.item}</span>
                      </div>
                      <span className="text-muted-foreground text-xs">{item.count}回</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.topHairItems.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-1.5">
                  <Scissors className="w-4 h-4 text-sky-500" />
                  よく使うヘアケアアイテム
                </h4>
                <div className="space-y-1.5">
                  {data.topHairItems.map((item, i) => (
                    <div key={item.item} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                        <span>{item.item}</span>
                      </div>
                      <span className="text-muted-foreground text-xs">{item.count}回</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.topSkinConditions.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  よくある肌の症状
                </h4>
                <div className="space-y-1.5">
                  {data.topSkinConditions.map((item, i) => (
                    <div key={item.item} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                        <span>{item.item}</span>
                      </div>
                      <span className="text-muted-foreground text-xs">{item.count}回</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
