'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { DailyCompletionRate } from '@/types/report'

interface CompletionTrendProps {
  data: DailyCompletionRate[]
  daysInMonth: number
}

export function CompletionTrend({ data, daysInMonth }: CompletionTrendProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">チェックリスト達成率の推移</CardTitle>
          <CardDescription className="text-xs md:text-sm">日別の達成率（折れ線グラフ）</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">データがありません</p>
        </CardContent>
      </Card>
    )
  }

  const chartWidth = 600
  const chartHeight = 200
  const paddingLeft = 40
  const paddingRight = 20
  const paddingTop = 10
  const paddingBottom = 30

  const innerWidth = chartWidth - paddingLeft - paddingRight
  const innerHeight = chartHeight - paddingTop - paddingBottom

  // 日付からday numberを取得
  const getDay = (dateStr: string) => parseInt(dateStr.split('-')[2], 10)

  // X座標計算
  const getX = (day: number) =>
    paddingLeft + ((day - 1) / Math.max(daysInMonth - 1, 1)) * innerWidth

  // Y座標計算（0〜100%）
  const getY = (rate: number) =>
    paddingTop + innerHeight - (rate / 100) * innerHeight

  // 折れ線のパス
  const linePath = data
    .map((d, i) => {
      const x = getX(getDay(d.date))
      const y = getY(d.rate)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  // 塗りつぶしエリアのパス
  const areaPath =
    linePath +
    ` L ${getX(getDay(data[data.length - 1].date))} ${paddingTop + innerHeight}` +
    ` L ${getX(getDay(data[0].date))} ${paddingTop + innerHeight} Z`

  // 平均達成率
  const avgRate = Math.round(data.reduce((a, b) => a + b.rate, 0) / data.length)

  // Y軸のラベル
  const yLabels = [0, 25, 50, 75, 100]

  // X軸のラベル（5日おき）
  const xLabels: number[] = []
  for (let d = 1; d <= daysInMonth; d += 5) {
    xLabels.push(d)
  }
  if (xLabels[xLabels.length - 1] !== daysInMonth) {
    xLabels.push(daysInMonth)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">チェックリスト達成率の推移</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          日別の達成率 — 月平均: <span className="font-semibold text-foreground">{avgRate}%</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-hidden">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full min-w-[300px]"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* グリッド線 */}
            {yLabels.map((label) => (
              <g key={label}>
                <line
                  x1={paddingLeft}
                  y1={getY(label)}
                  x2={chartWidth - paddingRight}
                  y2={getY(label)}
                  className="stroke-border"
                  strokeWidth={0.5}
                  strokeDasharray={label === 0 ? 'none' : '4,4'}
                />
                <text
                  x={paddingLeft - 8}
                  y={getY(label) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground"
                  fontSize={10}
                >
                  {label}%
                </text>
              </g>
            ))}

            {/* X軸ラベル */}
            {xLabels.map((day) => (
              <text
                key={day}
                x={getX(day)}
                y={chartHeight - 5}
                textAnchor="middle"
                className="fill-muted-foreground"
                fontSize={10}
              >
                {day}日
              </text>
            ))}

            {/* エリア塗りつぶし */}
            <path d={areaPath} className="fill-chart-2/20" />

            {/* 折れ線 */}
            <path
              d={linePath}
              fill="none"
              className="stroke-chart-2"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* データポイント */}
            {data.map((d) => (
              <circle
                key={d.date}
                cx={getX(getDay(d.date))}
                cy={getY(d.rate)}
                r={3}
                className="fill-chart-2 stroke-background"
                strokeWidth={1.5}
              />
            ))}

            {/* 平均線 */}
            <line
              x1={paddingLeft}
              y1={getY(avgRate)}
              x2={chartWidth - paddingRight}
              y2={getY(avgRate)}
              className="stroke-chart-1"
              strokeWidth={1}
              strokeDasharray="6,3"
              opacity={0.6}
            />
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
