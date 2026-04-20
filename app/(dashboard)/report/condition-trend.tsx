'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { DailyLog } from '@/types/daily-log'

interface ConditionTrendProps {
  data: DailyLog[]
  daysInMonth: number
}

export function ConditionTrend({ data, daysInMonth }: ConditionTrendProps) {
  const logsWithScores = data.filter(
    (d) => d.face_condition_score !== null || d.hair_condition_score !== null
  )

  if (logsWithScores.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">肌・髪コンディションの推移</CardTitle>
          <CardDescription className="text-xs md:text-sm">日別スコア（1〜10）</CardDescription>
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

  const getDay = (dateStr: string) => parseInt(dateStr.split('-')[2], 10)

  const getX = (day: number) =>
    paddingLeft + ((day - 1) / Math.max(daysInMonth - 1, 1)) * innerWidth

  // Y座標計算（1〜10）
  const getY = (score: number) =>
    paddingTop + innerHeight - ((score - 1) / 9) * innerHeight

  // 肌スコアのパス
  const faceData = logsWithScores.filter((d) => d.face_condition_score !== null)
  const hairData = logsWithScores.filter((d) => d.hair_condition_score !== null)

  const buildLinePath = (items: DailyLog[], getScore: (d: DailyLog) => number) =>
    items
      .map((d, i) => {
        const x = getX(getDay(d.log_date))
        const y = getY(getScore(d))
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
      })
      .join(' ')

  const faceLinePath = buildLinePath(faceData, (d) => d.face_condition_score!)
  const hairLinePath = buildLinePath(hairData, (d) => d.hair_condition_score!)

  // 平均スコア
  const avgFace =
    faceData.length > 0
      ? Math.round(
          (faceData.reduce((a, b) => a + b.face_condition_score!, 0) / faceData.length) * 10
        ) / 10
      : null
  const avgHair =
    hairData.length > 0
      ? Math.round(
          (hairData.reduce((a, b) => a + b.hair_condition_score!, 0) / hairData.length) * 10
        ) / 10
      : null

  // Y軸のラベル
  const yLabels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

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
        <CardTitle className="text-lg md:text-xl">肌・髪コンディションの推移</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          日別スコア（1〜10）
          {avgFace !== null && (
            <> — 肌平均: <span className="font-semibold text-pink-500">{avgFace}</span></>
          )}
          {avgHair !== null && (
            <> / 髪平均: <span className="font-semibold text-sky-500">{avgHair}</span></>
          )}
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
                  strokeDasharray="4,4"
                />
                <text
                  x={paddingLeft - 8}
                  y={getY(label) + 4}
                  textAnchor="end"
                  className="fill-muted-foreground"
                  fontSize={10}
                >
                  {label}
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

            {/* 肌スコア折れ線 */}
            {faceData.length > 0 && (
              <>
                <path
                  d={faceLinePath}
                  fill="none"
                  stroke="#ec4899"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {faceData.map((d) => (
                  <circle
                    key={`face-${d.log_date}`}
                    cx={getX(getDay(d.log_date))}
                    cy={getY(d.face_condition_score!)}
                    r={3}
                    fill="#ec4899"
                    className="stroke-background"
                    strokeWidth={1.5}
                  />
                ))}
              </>
            )}

            {/* 髪スコア折れ線 */}
            {hairData.length > 0 && (
              <>
                <path
                  d={hairLinePath}
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {hairData.map((d) => (
                  <circle
                    key={`hair-${d.log_date}`}
                    cx={getX(getDay(d.log_date))}
                    cy={getY(d.hair_condition_score!)}
                    r={3}
                    fill="#0ea5e9"
                    className="stroke-background"
                    strokeWidth={1.5}
                  />
                ))}
              </>
            )}

            {/* 肌平均線 */}
            {avgFace !== null && (
              <line
                x1={paddingLeft}
                y1={getY(avgFace)}
                x2={chartWidth - paddingRight}
                y2={getY(avgFace)}
                stroke="#ec4899"
                strokeWidth={1}
                strokeDasharray="6,3"
                opacity={0.6}
              />
            )}

            {/* 髪平均線 */}
            {avgHair !== null && (
              <line
                x1={paddingLeft}
                y1={getY(avgHair)}
                x2={chartWidth - paddingRight}
                y2={getY(avgHair)}
                stroke="#0ea5e9"
                strokeWidth={1}
                strokeDasharray="6,3"
                opacity={0.6}
              />
            )}
          </svg>

          {/* 凡例 */}
          <div className="flex items-center justify-center gap-6 mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-pink-500" />
              <span className="text-xs text-muted-foreground">肌</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-sky-500" />
              <span className="text-xs text-muted-foreground">髪</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
