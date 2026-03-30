'use client'

import { useState, useTransition } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Trash2, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createBeautyExpense, getBeautyExpensesByMonth, deleteBeautyExpense } from '@/app/actions/beauty-expense'

const CATEGORIES = [
  'スキンケア',
  'メイク',
  'ヘアケア',
  'ネイル',
  'エステ・サロン',
  'サプリ・内側ケア',
  'その他',
]

interface BeautyExpense {
  id: string
  expense_date: string
  category: string
  amount: number
  memo: string | null
}

interface BeautyExpenseSectionProps {
  initialExpenses: BeautyExpense[]
  currentYear: number
  currentMonth: number
}

export function BeautyExpenseSection({
  initialExpenses,
  currentYear,
  currentMonth,
}: BeautyExpenseSectionProps) {
  const [expenses, setExpenses] = useState<BeautyExpense[]>(initialExpenses)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // デフォルトの日付は今日
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [expenseDate, setExpenseDate] = useState(todayStr)
  const [category, setCategory] = useState(CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0)

  const refreshExpenses = async () => {
    const data = await getBeautyExpensesByMonth(currentYear, currentMonth)
    setExpenses(data)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    const formData = new FormData()
    formData.set('expenseDate', expenseDate)
    formData.set('category', category)
    formData.set('amount', amount)
    formData.set('memo', memo)

    startTransition(async () => {
      const result = await createBeautyExpense(formData)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      setAmount('')
      setMemo('')
      await refreshExpenses()
    })
  }

  const handleDelete = (expenseId: string) => {
    startTransition(async () => {
      const result = await deleteBeautyExpense(expenseId)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      await refreshExpenses()
    })
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">美容代記録</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 入力フォーム */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="expenseDate">日付</Label>
            <Input
              id="expenseDate"
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="category">カテゴリ</Label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="amount">金額（円）</Label>
            <Input
              id="amount"
              type="number"
              min="0"
              step="1"
              placeholder="例: 3000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="memo">メモ（任意）</Label>
            <Input
              id="memo"
              type="text"
              placeholder="商品名など"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-red-500">{errorMessage}</p>
          )}

          <Button type="submit" disabled={isPending} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            {isPending ? '保存中...' : '追加'}
          </Button>
        </form>

        {/* 月合計 */}
        <div className="border-t pt-3">
          <p className="text-sm text-muted-foreground">
            {currentYear}年{currentMonth}月の合計
          </p>
          <p className="text-2xl font-bold">¥{totalAmount.toLocaleString()}</p>
        </div>

        {/* 履歴リスト */}
        {expenses.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between rounded-md border p-2 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground shrink-0">
                      {format(new Date(expense.expense_date + 'T00:00:00'), 'M/d', { locale: ja })}
                    </span>
                    <span className="font-medium truncate">{expense.category}</span>
                  </div>
                  {expense.memo && (
                    <p className="text-xs text-muted-foreground truncate">{expense.memo}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="font-semibold">¥{expense.amount.toLocaleString()}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(expense.id)}
                    disabled={isPending}
                    className="text-muted-foreground hover:text-red-500 transition-colors"
                    aria-label="削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {expenses.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-2">
            今月の記録はまだありません
          </p>
        )}
      </CardContent>
    </Card>
  )
}
