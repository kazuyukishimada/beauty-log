'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { DailyLog } from '@/types/daily-log'

interface LifestyleTrendProps {
  data: DailyLog[]
  daysInMonth: number
}

export function LifestyleTrend({ data, daysInMonth }: LifestyleTrendProps) {
  const logsWithLifestyle = data.filter(
    (d) =>
      d.water_intake_ml !== null ||
      d.sleep_hours !== null ||
      d.sleep_quality !== null
  )

  if (logsWithLifestyle.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">ライフスタイル推移</CardTitle>
          <CardDescription className="text-xs md:text-sm">
            水分摂取量・睡眠時間・睡眠の質
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">データがありません</p>
        </CardContent>
      </Card>
    )
  }

  const chartWidth = 600
  const chartHeight = 200
  const paddingLeft = 50
  const paddingRight = 20
  const paddingTop = 10
  const paddingBottom = 30

  const innerWidth = chartWidth - paddingLeft - paddingRight
  const innerHeight = chartHeight - paddingTop - paddingBottom

  const getDay = (dateStr: string) => parseInt(dateStr.split('-')[2], 10)
  const getX = (day: number) =>
    paddingLeft + ((day - 1) / Math.max(daysInMonth - 1, 1)) * innerWidth

  // 水分データ
  const waterData = data.filter((d) => d.water_intake_ml !== null)
  const maxWater = waterData.length > 0 ? Math.max(...waterData.map((d) => d.water_intake_ml!)) : 3000
  const waterCeil = Math.ceil(maxWater / 500) * 500

  const getWaterY = (ml: number) =>
    paddingTop + innerHeight - (ml / waterCeil) * innerHeight

  const waterLinePath = waterData
    .map((d, i) => {
      const x = getX(getDay(d.log_date))
      const y = getWaterY(d.water_intake_ml!)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  // 睡眠時間データ
  const sleepData = data.filter((d) => d.sleep_hours !== null)
  const maxSleep = 12
  const getSleepY = (hours: number) =>
    paddingTop + innerHeight - (hours / maxSleep) * innerHeight

  const sleepLinePath = sleepData
    .map((d, i) => {
      const x = getX(getDay(d.log_date))
      const y = getSleepY(d.sleep_hours!)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  // 睡眠の質データ（1-10スケール）
  const sleepQualityData = data.filter((d) => d.sleep_quality !== null)
  const getSleepQualityY = (score: number) =>
    paddingTop + innerHeight - ((score - 1) / 9) * innerHeight

  const sleepQualityLinePath = sleepQualityData
    .map((d, i) => {
      const x = getX(getDay(d.log_date))
      const y = getSleepQualityY(d.sleep_quality!)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  // 平均値
  const avgWater =
    waterData.length > 0
      ? Math.round(waterData.reduce((a, b) => a + b.water_intake_ml!, 0) / waterData.length)
      : null
  const avgSleep =
    sleepData.length > 0
      ? Math.round(
          (sleepData.reduce((a, b) => a + b.sleep_hours!, 0) / sleepData.length) * 10
        ) / 10
      : null
  const avgSleepQuality =
    sleepQualityData.length > 0
      ? Math.round(
          (sleepQualityData.reduce((a, b) => a + b.sleep_quality!, 0) / sleepQualityData.length) * 10
        ) / 10
      : null

  // X軸ラベル（5日おき）
  const xLabels: number[] = []
  for (let d = 1; d <= daysInMonth; d += 5) {
    xLabels.push(d)
  }
  if (xLabels[xLabels.length - 1] !== daysInMonth) {
    xLabels.push(daysInMonth)
  }

  // 水分摂取量チャートのY軸ラベル
  const waterYLabels: number[] = []
  for (let v = 0; v <= waterCeil; v += 500) {
    waterYLabels.push(v)
  }

  // 睡眠チャートのY軸ラベル
  const sleepYLabels = [0, 3, 6, 9, 12]

  // 睡眠の質のY軸ラベル
  const qualityYLabels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">ライフスタイル推移</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          水分摂取量・睡眠時間・睡眠の質の日別推移
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 overflow-hidden">
        {/* 水分摂取量 */}
        {waterData.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              水分摂取量（ml）
              {avgWater !== null && (
                <span className="text-xs font-normal text-muted-foreground">
                  — 平均: <span className="font-semibold text-blue-500">{avgWater}ml</span>
                </span>
              )}
            </h4>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full min-w-[300px]"
                preserveAspectRatio="xMidYMid meet"
              >
                {waterYLabels.map((label) => (
                  <g key={label}>
                    <line
                      x1={paddingLeft}
                      y1={getWaterY(label)}
                      x2={chartWidth - paddingRight}
                      y2={getWaterY(label)}
                      className="stroke-border"
                      strokeWidth={0.5}
                      strokeDasharray="4,4"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={getWaterY(label) + 4}
                      textAnchor="end"
                      className="fill-muted-foreground"
                      fontSize={10}
                    >
                      {label}
                    </text>
                  </g>
                ))}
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
                <path
                  d={waterLinePath}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {waterData.map((d) => (
                  <circle
                    key={`water-${d.log_date}`}
                    cx={getX(getDay(d.log_date))}
                    cy={getWaterY(d.water_intake_ml!)}
                    r={3}
                    fill="#3b82f6"
                    className="stroke-background"
                    strokeWidth={1.5}
                  />
                ))}
                {/* 水分平均線 */}
                {avgWater !== null && (
                  <line
                    x1={paddingLeft}
                    y1={getWaterY(avgWater)}
                    x2={chartWidth - paddingRight}
                    y2={getWaterY(avgWater)}
                    stroke="#3b82f6"
                    strokeWidth={1}
                    strokeDasharray="6,3"
                    opacity={0.6}
                  />
                )}
              </svg>
            </div>
          </div>
        )}

        {/* 睡眠時間 */}
        {sleepData.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-indigo-500" />
              睡眠時間（時間）
              {avgSleep !== null && (
                <span className="text-xs font-normal text-muted-foreground">
                  — 平均: <span className="font-semibold text-indigo-500">{avgSleep}h</span>
                </span>
              )}
            </h4>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full min-w-[300px]"
                preserveAspectRatio="xMidYMid meet"
              >
                {sleepYLabels.map((label) => (
                  <g key={label}>
                    <line
                      x1={paddingLeft}
                      y1={getSleepY(label)}
                      x2={chartWidth - paddingRight}
                      y2={getSleepY(label)}
                      className="stroke-border"
                      strokeWidth={0.5}
                      strokeDasharray="4,4"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={getSleepY(label) + 4}
                      textAnchor="end"
                      className="fill-muted-foreground"
                      fontSize={10}
                    >
                      {label}
                    </text>
                  </g>
                ))}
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
                <path
                  d={sleepLinePath}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {sleepData.map((d) => (
                  <circle
                    key={`sleep-${d.log_date}`}
                    cx={getX(getDay(d.log_date))}
                    cy={getSleepY(d.sleep_hours!)}
                    r={3}
                    fill="#6366f1"
                    className="stroke-background"
                    strokeWidth={1.5}
                  />
                ))}
                {/* 睡眠時間平均線 */}
                {avgSleep !== null && (
                  <line
                    x1={paddingLeft}
                    y1={getSleepY(avgSleep)}
                    x2={chartWidth - paddingRight}
                    y2={getSleepY(avgSleep)}
                    stroke="#6366f1"
                    strokeWidth={1}
                    strokeDasharray="6,3"
                    opacity={0.6}
                  />
                )}
              </svg>
            </div>
          </div>
        )}

        {/* 睡眠の質 */}
        {sleepQualityData.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              睡眠の質（1〜10）
              {avgSleepQuality !== null && (
                <span className="text-xs font-normal text-muted-foreground">
                  — 平均: <span className="font-semibold text-violet-500">{avgSleepQuality}</span>
                </span>
              )}
            </h4>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full min-w-[300px]"
                preserveAspectRatio="xMidYMid meet"
              >
                {qualityYLabels.map((label) => (
                  <g key={label}>
                    <line
                      x1={paddingLeft}
                      y1={getSleepQualityY(label)}
                      x2={chartWidth - paddingRight}
                      y2={getSleepQualityY(label)}
                      className="stroke-border"
                      strokeWidth={0.5}
                      strokeDasharray="4,4"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={getSleepQualityY(label) + 4}
                      textAnchor="end"
                      className="fill-muted-foreground"
                      fontSize={10}
                    >
                      {label}
                    </text>
                  </g>
                ))}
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
                <path
                  d={sleepQualityLinePath}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {sleepQualityData.map((d) => (
                  <circle
                    key={`quality-${d.log_date}`}
                    cx={getX(getDay(d.log_date))}
                    cy={getSleepQualityY(d.sleep_quality!)}
                    r={3}
                    fill="#8b5cf6"
                    className="stroke-background"
                    strokeWidth={1.5}
                  />
                ))}
                {/* 睡眠の質平均線 */}
                {avgSleepQuality !== null && (
                  <line
                    x1={paddingLeft}
                    y1={getSleepQualityY(avgSleepQuality)}
                    x2={chartWidth - paddingRight}
                    y2={getSleepQualityY(avgSleepQuality)}
                    stroke="#8b5cf6"
                    strokeWidth={1}
                    strokeDasharray="6,3"
                    opacity={0.6}
                  />
                )}
              </svg>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
