'use client'

import { useState, useTransition } from 'react'
import { format, isPast, isToday } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Trash2, Plus, Bell, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createTreatmentReminder,
  getTreatmentReminders,
  toggleTreatmentReminder,
  deleteTreatmentReminder,
} from '@/app/actions/treatment-reminder'
import { TREATMENT_CATEGORIES } from '@/lib/constants'
import PlanLimitBanner from '@/components/plan-limit-banner'

interface Salon {
  id: string
  name: string
  category: string
}

interface TreatmentReminder {
  id: string
  salon_id: string | null
  title: string
  category: string
  reservation_date: string
  memo: string | null
  is_done: boolean
  notify_by_email: boolean
  notified_at: string | null
}

interface RemindersSectionProps {
  initialReminders: TreatmentReminder[]
  salons: Salon[]
}

export function RemindersSection({
  initialReminders,
  salons,
}: RemindersSectionProps) {
  const [reminders, setReminders] = useState<TreatmentReminder[]>(initialReminders)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>(TREATMENT_CATEGORIES[0])
  const [reservationDate, setReservationDate] = useState('')
  const [salonId, setSalonId] = useState('')
  const [memo, setMemo] = useState('')
  const [notifyByEmail, setNotifyByEmail] = useState(true)

  const refreshReminders = async () => {
    const data = await getTreatmentReminders()
    setReminders(data)
  }

  const resetForm = () => {
    setTitle('')
    setCategory(TREATMENT_CATEGORIES[0])
    setReservationDate('')
    setSalonId('')
    setMemo('')
    setNotifyByEmail(true)
    setErrorMessage(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    const formData = new FormData()
    formData.set('title', title)
    formData.set('category', category)
    formData.set('reservationDate', reservationDate)
    if (salonId) formData.set('salonId', salonId)
    if (memo) formData.set('memo', memo)
    formData.set('notifyByEmail', notifyByEmail ? 'true' : 'false')

    startTransition(async () => {
      const result = await createTreatmentReminder(formData)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      resetForm()
      setIsModalOpen(false)
      await refreshReminders()
    })
  }

  const handleToggle = (reminderId: string, currentDone: boolean) => {
    startTransition(async () => {
      const result = await toggleTreatmentReminder(reminderId, !currentDone)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      await refreshReminders()
    })
  }

  const handleDelete = (reminderId: string) => {
    startTransition(async () => {
      const result = await deleteTreatmentReminder(reminderId)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      await refreshReminders()
    })
  }

  const getSalonName = (id: string | null) => {
    if (!id) return null
    return salons.find((s) => s.id === id)?.name ?? null
  }

  const getDateStyle = (dateStr: string, isDone: boolean) => {
    if (isDone) return 'text-muted-foreground'
    const date = new Date(dateStr + 'T00:00:00')
    if (isToday(date)) return 'text-blue-600 font-semibold'
    if (isPast(date)) return 'text-red-600 font-semibold'
    return 'text-foreground'
  }

  const upcomingCount = reminders.filter((r) => !r.is_done).length

  return (
    <>
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg md:text-xl">次回予約リマインダー</CardTitle>
            {upcomingCount > 0 && (
              <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5">
                {upcomingCount}
              </span>
            )}
          </div>
          <Button onClick={() => setIsModalOpen(true)} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            追加
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <PlanLimitBanner resource="reminders" used={reminders.length} />
          {reminders.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {reminders.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center gap-2 rounded-md border p-2 text-sm ${
                    r.is_done ? 'opacity-60' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(r.id, r.is_done)}
                    disabled={isPending}
                    className={`shrink-0 h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                      r.is_done
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    aria-label={r.is_done ? '未完了に戻す' : '完了にする'}
                  >
                    {r.is_done && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Bell className="h-3 w-3 shrink-0 text-muted-foreground" />
                      <span className={getDateStyle(r.reservation_date, r.is_done)}>
                        {format(new Date(r.reservation_date + 'T00:00:00'), 'yyyy/M/d', { locale: ja })}
                      </span>
                      <span className="text-xs text-muted-foreground">{r.category}</span>
                    </div>
                    <p className={`font-medium ${r.is_done ? 'line-through' : ''}`}>
                      {r.title}
                    </p>
                    {getSalonName(r.salon_id) && (
                      <p className="text-xs text-muted-foreground">🏠 {getSalonName(r.salon_id)}</p>
                    )}
                    {r.memo && (
                      <p className="text-xs text-muted-foreground">{r.memo}</p>
                    )}
                    {r.notify_by_email && !r.is_done && (
                      <p className="text-xs text-muted-foreground">
                        {r.notified_at ? '📧 お知らせメール送信済み' : '📧 前日にメールでお知らせ'}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    disabled={isPending}
                    className="shrink-0 text-muted-foreground hover:text-red-500 transition-colors"
                    aria-label="削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              リマインダーはまだありません
            </p>
          )}
        </CardContent>
      </Card>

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
                <CardTitle>リマインダーを追加</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="reminderTitle">タイトル</Label>
                    <Input
                      id="reminderTitle"
                      type="text"
                      placeholder="例: ネイル付け替え"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="reminderCategory">カテゴリ</Label>
                    <select
                      id="reminderCategory"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      {TREATMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="reminderDate">予約日</Label>
                    <Input
                      id="reminderDate"
                      type="date"
                      value={reservationDate}
                      onChange={(e) => setReservationDate(e.target.value)}
                      required
                    />
                  </div>

                  {salons.length > 0 && (
                    <div className="space-y-1">
                      <Label htmlFor="reminderSalon">サロン（任意）</Label>
                      <select
                        id="reminderSalon"
                        value={salonId}
                        onChange={(e) => setSalonId(e.target.value)}
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <option value="">選択しない</option>
                        {salons.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-1">
                    <Label htmlFor="reminderMemo">メモ（任意）</Label>
                    <Input
                      id="reminderMemo"
                      type="text"
                      placeholder="補足メモ"
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm" htmlFor="reminderNotify">
                    <input
                      id="reminderNotify"
                      type="checkbox"
                      className="h-4 w-4"
                      checked={notifyByEmail}
                      onChange={(e) => setNotifyByEmail(e.target.checked)}
                    />
                    予約日の前日にメールでお知らせする
                  </label>

                  {errorMessage && (
                    <p className="text-sm text-red-500">{errorMessage}</p>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => { setIsModalOpen(false); resetForm() }}
                      disabled={isPending}
                      className="flex-1"
                    >
                      キャンセル
                    </Button>
                    <Button type="submit" disabled={isPending} className="flex-1">
                      {isPending ? '保存中...' : '追加'}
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
