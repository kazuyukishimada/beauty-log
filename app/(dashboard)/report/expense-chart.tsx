'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { ExpenseSummary } from '@/app/api/report'

interface ExpenseChartProps {
  summary: ExpenseSummary[]
  grandTotal: number
}

// カテゴリごとの色
const CATEGORY_COLORS: Record<string, string> = {
  'スキンケア': '#ec4899',
  'メイク': '#f97316',
  'ヘアケア': '#0ea5e9',
  'ネイル': '#a855f7',
  'エステ・サロン': '#10b981',
  'サプリ・内側ケア': '#eab308',
  'その他': '#6b7280',
}

const getColor = (category: string, index: number) => {
  const fallbackColors = ['#ec4899', '#0ea5e9', '#f97316', '#a855f7', '#10b981', '#eab308', '#6b7280']
  return CATEGORY_COLORS[category] || fallbackColors[index % fallbackColors.length]
}

export function ExpenseChart({ summary, grandTotal }: ExpenseChartProps) {
  if (summary.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">美容費カテゴリ別</CardTitle>
          <CardDescription className="text-xs md:text-sm">カテゴリ別の支出割合と金額</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">データがありません</p>
        </CardContent>
      </Card>
    )
  }

  // 円グラフのパラメータ
  const pieSize = 180
  const pieCenter = pieSize / 2
  const pieRadius = 70
  const innerRadius = 40

  // 円グラフのセグメントを生成
  const segments: { path: string; color: string; category: string; percentage: number }[] = []
  let currentAngle = -90 // 12時位置から開始

  for (let i = 0; i < summary.length; i++) {
    const item = summary[i]
    const percentage = (item.total / grandTotal) * 100
    const angle = (percentage / 100) * 360
    const color = getColor(item.category, i)

    const startAngleRad = (currentAngle * Math.PI) / 180
    const endAngleRad = ((currentAngle + angle) * Math.PI) / 180

    const outerX1 = pieCenter + pieRadius * Math.cos(startAngleRad)
    const outerY1 = pieCenter + pieRadius * Math.sin(startAngleRad)
    const outerX2 = pieCenter + pieRadius * Math.cos(endAngleRad)
    const outerY2 = pieCenter + pieRadius * Math.sin(endAngleRad)

    const innerX1 = pieCenter + innerRadius * Math.cos(endAngleRad)
    const innerY1 = pieCenter + innerRadius * Math.sin(endAngleRad)
    const innerX2 = pieCenter + innerRadius * Math.cos(startAngleRad)
    const innerY2 = pieCenter + innerRadius * Math.sin(startAngleRad)

    const largeArc = angle > 180 ? 1 : 0

    const path = [
      `M ${outerX1} ${outerY1}`,
      `A ${pieRadius} ${pieRadius} 0 ${largeArc} 1 ${outerX2} ${outerY2}`,
      `L ${innerX1} ${innerY1}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerX2} ${innerY2}`,
      'Z',
    ].join(' ')

    segments.push({ path, color, category: item.category, percentage })
    currentAngle += angle
  }

  // 棒グラフの最大値
  const maxAmount = Math.max(...summary.map((s) => s.total))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">美容費カテゴリ別</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          合計: <span className="font-semibold text-foreground">¥{grandTotal.toLocaleString()}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          {/* 円グラフ */}
          <div className="flex-shrink-0">
            <svg width={pieSize} height={pieSize} viewBox={`0 0 ${pieSize} ${pieSize}`}>
              {segments.map((seg) => (
                <path
                  key={seg.category}
                  d={seg.path}
                  fill={seg.color}
                  className="transition-opacity hover:opacity-80"
                />
              ))}
              {/* 中央テキスト */}
              <text
                x={pieCenter}
                y={pieCenter - 6}
                textAnchor="middle"
                className="fill-muted-foreground"
                fontSize={10}
              >
                合計
              </text>
              <text
                x={pieCenter}
                y={pieCenter + 10}
                textAnchor="middle"
                className="fill-foreground"
                fontSize={13}
                fontWeight="bold"
              >
                ¥{grandTotal.toLocaleString()}
              </text>
            </svg>
          </div>

          {/* 棒グラフ + 凡例 */}
          <div className="flex-1 w-full space-y-3">
            {summary.map((item, i) => {
              const color = getColor(item.category, i)
              const percentage = Math.round((item.total / grandTotal) * 100)
              const barWidth = maxAmount > 0 ? (item.total / maxAmount) * 100 : 0

              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="truncate">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-muted-foreground text-xs">{percentage}%</span>
                      <span className="font-medium">¥{item.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
