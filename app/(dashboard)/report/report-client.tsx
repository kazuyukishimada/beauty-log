'use client'

import { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CompletionTrend } from './completion-trend'
import { ConditionTrend } from './condition-trend'
import { LifestyleTrend } from './lifestyle-trend'
import { ExpenseChart } from './expense-chart'
import { MonthlySummary } from './monthly-summary'
import { ProductCorrelationCard } from './product-correlation'
import {
  getMonthlyCompletionRates,
  getMonthlyDailyLogs,
  getMonthlyExpenseSummary,
  getMonthlySummary,
} from '@/app/actions/report'
import type { DailyCompletionRate, ExpenseSummary, MonthlySummaryData } from '@/types/report'
import type { DailyLog } from '@/types/daily-log'

interface ReportClientProps {
  initialYear: number
  initialMonth: number
  initialCompletionRates: DailyCompletionRate[]
  initialDailyLogs: DailyLog[]
  initialExpenseSummary: ExpenseSummary[]
  initialGrandTotal: number
  initialMonthlySummary: MonthlySummaryData
}

export default function ReportClient({
  initialYear,
  initialMonth,
  initialCompletionRates,
  initialDailyLogs,
  initialExpenseSummary,
  initialGrandTotal,
  initialMonthlySummary,
}: ReportClientProps) {
  const [year, setYear] = useState(initialYear)
  const [month, setMonth] = useState(initialMonth)
  const [loading, setLoading] = useState(false)

  const [completionRates, setCompletionRates] = useState(initialCompletionRates)
  const [dailyLogs, setDailyLogs] = useState(initialDailyLogs)
  const [expenseSummary, setExpenseSummary] = useState(initialExpenseSummary)
  const [grandTotal, setGrandTotal] = useState(initialGrandTotal)
  const [monthlySummary, setMonthlySummary] = useState(initialMonthlySummary)

  const daysInMonth = new Date(year, month, 0).getDate()

  const isCurrentMonth = year === initialYear && month === initialMonth

  const loadData = useCallback(async (y: number, m: number) => {
    setLoading(true)
    try {
      const [cr, dl, es, ms] = await Promise.all([
        getMonthlyCompletionRates(y, m),
        getMonthlyDailyLogs(y, m),
        getMonthlyExpenseSummary(y, m),
        getMonthlySummary(y, m),
      ])
      setCompletionRates(cr)
      setDailyLogs(dl)
      setExpenseSummary(es.summary)
      setGrandTotal(es.grandTotal)
      setMonthlySummary(ms)
    } finally {
      setLoading(false)
    }
  }, [])

  const goToPrevMonth = () => {
    let newYear = year
    let newMonth = month - 1
    if (newMonth < 1) {
      newMonth = 12
      newYear -= 1
    }
    setYear(newYear)
    setMonth(newMonth)
  }

  const goToNextMonth = () => {
    let newYear = year
    let newMonth = month + 1
    if (newMonth > 12) {
      newMonth = 1
      newYear += 1
    }
    setYear(newYear)
    setMonth(newMonth)
  }

  // 月変更時にデータを再取得
  useEffect(() => {
    if (isCurrentMonth) {
      // 初期データに戻す
      setCompletionRates(initialCompletionRates)
      setDailyLogs(initialDailyLogs)
      setExpenseSummary(initialExpenseSummary)
      setGrandTotal(initialGrandTotal)
      setMonthlySummary(initialMonthlySummary)
    } else {
      loadData(year, month)
    }
  }, [year, month, isCurrentMonth, loadData, initialCompletionRates, initialDailyLogs, initialExpenseSummary, initialGrandTotal, initialMonthlySummary])

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6 overflow-x-hidden">
      {/* 月ナビゲーション */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={goToPrevMonth}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="前月"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl md:text-2xl font-bold min-w-[160px] text-center">
          {year}年{month}月
        </h2>
        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="翌月"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-sm text-muted-foreground">読み込み中...</div>
        </div>
      ) : (
        <>
          {/* 月間サマリー */}
          <MonthlySummary data={monthlySummary} />

          {/* チェックリスト達成率推移 */}
          <CompletionTrend data={completionRates} daysInMonth={daysInMonth} />

          {/* 肌・髪コンディション推移 */}
          <ConditionTrend data={dailyLogs} daysInMonth={daysInMonth} />

          {/* ライフスタイル推移 */}
          <LifestyleTrend data={dailyLogs} daysInMonth={daysInMonth} />

          {/* 美容費カテゴリ別 */}
          <ExpenseChart summary={expenseSummary} grandTotal={grandTotal} />
        </>
      )}

      {/* コスメ相関分析（月に依存しないため月ナビの外側に置く） */}
      <ProductCorrelationCard />
    </div>
  )
}
