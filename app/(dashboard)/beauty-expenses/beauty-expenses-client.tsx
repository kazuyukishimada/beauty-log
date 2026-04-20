'use client'

import { useState, useTransition } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Trash2, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createBeautyExpense,
  updateBeautyExpense,
  getAllBeautyExpenses,
  deleteBeautyExpense,
} from '@/app/actions/beauty-expense'
import { BEAUTY_EXPENSE_CATEGORIES } from '@/lib/constants'

interface BeautyExpense {
  id: string
  expense_date: string
  category: string
  amount: number
  memo: string | null
}

interface BeautyExpensesClientProps {
  initialExpenses: BeautyExpense[]
}

export default function BeautyExpensesClient({
  initialExpenses,
}: BeautyExpensesClientProps) {
  const [expenses, setExpenses] = useState<BeautyExpense[]>(initialExpenses)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<BeautyExpense | null>(null)

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [expenseDate, setExpenseDate] = useState(todayStr)
  const [category, setCategory] = useState<string>(BEAUTY_EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0)

  const refreshExpenses = async () => {
    const data = await getAllBeautyExpenses()
    setExpenses(data)
  }

  const openAddModal = () => {
    setEditingExpense(null)
    setExpenseDate(todayStr)
    setCategory(BEAUTY_EXPENSE_CATEGORIES[0])
    setAmount('')
    setMemo('')
    setErrorMessage(null)
    setIsModalOpen(true)
  }

  const openEditModal = (expense: BeautyExpense) => {
    setEditingExpense(expense)
    setExpenseDate(expense.expense_date)
    setCategory(expense.category)
    setAmount(String(expense.amount))
    setMemo(expense.memo ?? '')
    setErrorMessage(null)
    setIsModalOpen(true)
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
      const result = editingExpense
        ? await updateBeautyExpense(editingExpense.id, formData)
        : await createBeautyExpense(formData)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      setExpenseDate(todayStr)
      setCategory(BEAUTY_EXPENSE_CATEGORIES[0])
      setAmount('')
      setMemo('')
      setErrorMessage(null)
      setEditingExpense(null)
      setIsModalOpen(false)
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

  // 月ごとにグループ化
  const groupedByMonth = expenses.reduce<Record<string, BeautyExpense[]>>((acc, expense) => {
    const date = new Date(expense.expense_date + 'T00:00:00')
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    if (!acc[key]) acc[key] = []
    acc[key].push(expense)
    return acc
  }, {})

  const sortedMonths = Object.keys(groupedByMonth).sort((a, b) => b.localeCompare(a))

  return (
    <>
      <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
        <Card className="w-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-lg md:text-xl">美容代記録</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                合計: ¥{totalAmount.toLocaleString()}
              </p>
            </div>
            <Button onClick={openAddModal} size="sm">
              <Plus className="h-4 w-4 mr-1" />
              追加
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {sortedMonths.length > 0 ? (
              sortedMonths.map((monthKey) => {
                const monthExpenses = groupedByMonth[monthKey]
                const [yearStr, monthStr] = monthKey.split('-')
                const monthTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0)

                return (
                  <div key={monthKey}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold text-muted-foreground">
                        {yearStr}年{parseInt(monthStr)}月
                      </h3>
                      <span className="text-sm font-semibold">
                        ¥{monthTotal.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {monthExpenses.map((expense) => (
                        <div
                          key={expense.id}
                          role="button"
                          tabIndex={0}
                          className="flex items-center justify-between rounded-md border p-2 text-sm cursor-pointer hover:bg-accent/50 transition-colors"
                          onClick={() => openEditModal(expense)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              openEditModal(expense)
                            }
                          }}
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
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDelete(expense.id)
                              }}
                              disabled={isPending}
                              className="text-muted-foreground hover:text-red-500 transition-colors"
                              aria-label={`${expense.category} ¥${expense.amount.toLocaleString()} を削除`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                記録はまだありません
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 追加モーダル */}
      {isModalOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => !isPending && setIsModalOpen(false)}
          />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md">
            <Card>
              <CardHeader>
                <CardTitle>{editingExpense ? '美容代を編集' : '美容代を追加'}</CardTitle>
              </CardHeader>
              <CardContent>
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
                      {BEAUTY_EXPENSE_CATEGORIES.map((cat) => (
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

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsModalOpen(false)}
                      disabled={isPending}
                      className="flex-1"
                    >
                      キャンセル
                    </Button>
                    <Button type="submit" disabled={isPending} className="flex-1">
                      {isPending ? '保存中...' : editingExpense ? '更新' : '追加'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  )
}
