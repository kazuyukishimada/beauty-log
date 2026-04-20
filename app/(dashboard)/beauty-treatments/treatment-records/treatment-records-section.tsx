'use client'

import { useState, useTransition } from 'react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Trash2, Plus, Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createBeautyTreatment,
  getBeautyTreatments,
  deleteBeautyTreatment,
} from '@/app/actions/beauty-treatment'
import { TREATMENT_CATEGORIES } from '@/lib/constants'

interface Salon {
  id: string
  name: string
  category: string
}

interface BeautyTreatment {
  id: string
  salon_id: string | null
  treatment_date: string
  category: string
  menu: string
  amount: number | null
  satisfaction: number | null
  memo: string | null
  next_reservation_date: string | null
}

interface TreatmentRecordsSectionProps {
  initialTreatments: BeautyTreatment[]
  salons: Salon[]
}

export function TreatmentRecordsSection({
  initialTreatments,
  salons,
}: TreatmentRecordsSectionProps) {
  const [treatments, setTreatments] = useState<BeautyTreatment[]>(initialTreatments)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [treatmentDate, setTreatmentDate] = useState(todayStr)
  const [category, setCategory] = useState<string>(TREATMENT_CATEGORIES[0])
  const [menu, setMenu] = useState('')
  const [salonId, setSalonId] = useState('')
  const [amount, setAmount] = useState('')
  const [satisfaction, setSatisfaction] = useState<number | null>(null)
  const [memo, setMemo] = useState('')
  const [nextReservationDate, setNextReservationDate] = useState('')

  const refreshTreatments = async () => {
    const data = await getBeautyTreatments()
    setTreatments(data)
  }

  const resetForm = () => {
    setTreatmentDate(todayStr)
    setCategory(TREATMENT_CATEGORIES[0])
    setMenu('')
    setSalonId('')
    setAmount('')
    setSatisfaction(null)
    setMemo('')
    setNextReservationDate('')
    setErrorMessage(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    const formData = new FormData()
    formData.set('treatmentDate', treatmentDate)
    formData.set('category', category)
    formData.set('menu', menu)
    if (salonId) formData.set('salonId', salonId)
    if (amount) formData.set('amount', amount)
    if (satisfaction) formData.set('satisfaction', String(satisfaction))
    if (memo) formData.set('memo', memo)
    if (nextReservationDate) formData.set('nextReservationDate', nextReservationDate)

    startTransition(async () => {
      const result = await createBeautyTreatment(formData)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      resetForm()
      setIsModalOpen(false)
      await refreshTreatments()
    })
  }

  const handleDelete = (treatmentId: string) => {
    startTransition(async () => {
      const result = await deleteBeautyTreatment(treatmentId)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      await refreshTreatments()
    })
  }

  const getSalonName = (id: string | null) => {
    if (!id) return null
    return salons.find((s) => s.id === id)?.name ?? null
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg md:text-xl">施術記録</CardTitle>
          <Button onClick={() => setIsModalOpen(true)} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            追加
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {treatments.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {treatments.map((t) => (
                <div
                  key={t.id}
                  className="rounded-md border p-3 text-sm space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground shrink-0">
                        {format(new Date(t.treatment_date + 'T00:00:00'), 'yyyy/M/d', { locale: ja })}
                      </span>
                      <span className="font-medium">{t.category}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(t.id)}
                      disabled={isPending}
                      className="text-muted-foreground hover:text-red-500 transition-colors"
                      aria-label="削除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="font-semibold">{t.menu}</p>
                  {getSalonName(t.salon_id) && (
                    <p className="text-xs text-muted-foreground">🏠 {getSalonName(t.salon_id)}</p>
                  )}
                  <div className="flex items-center gap-3 flex-wrap">
                    {t.amount != null && (
                      <span className="text-xs">¥{t.amount.toLocaleString()}</span>
                    )}
                    {t.satisfaction != null && (
                      <span className="text-xs flex items-center gap-0.5">
                        <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                        {t.satisfaction}
                      </span>
                    )}
                    {t.next_reservation_date && (
                      <span className="text-xs text-blue-600">
                        次回: {format(new Date(t.next_reservation_date + 'T00:00:00'), 'M/d', { locale: ja })}
                      </span>
                    )}
                  </div>
                  {t.memo && (
                    <p className="text-xs text-muted-foreground">{t.memo}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              施術記録はまだありません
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
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>施術記録を追加</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="treatmentDate">施術日</Label>
                    <Input
                      id="treatmentDate"
                      type="date"
                      value={treatmentDate}
                      onChange={(e) => setTreatmentDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="treatmentCategory">カテゴリ</Label>
                    <select
                      id="treatmentCategory"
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
                    <Label htmlFor="treatmentMenu">施術メニュー</Label>
                    <Input
                      id="treatmentMenu"
                      type="text"
                      placeholder="例: フェイシャルエステ"
                      value={menu}
                      onChange={(e) => setMenu(e.target.value)}
                      required
                    />
                  </div>

                  {salons.length > 0 && (
                    <div className="space-y-1">
                      <Label htmlFor="treatmentSalon">サロン（任意）</Label>
                      <select
                        id="treatmentSalon"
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
                    <Label htmlFor="treatmentAmount">金額（任意）</Label>
                    <Input
                      id="treatmentAmount"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="例: 10000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label>満足度（任意）</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setSatisfaction(satisfaction === n ? null : n)}
                          className="p-1"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              satisfaction != null && n <= satisfaction
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="treatmentNextDate">次回予約日（任意）</Label>
                    <Input
                      id="treatmentNextDate"
                      type="date"
                      value={nextReservationDate}
                      onChange={(e) => setNextReservationDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="treatmentMemo">メモ（任意）</Label>
                    <Input
                      id="treatmentMemo"
                      type="text"
                      placeholder="施術の感想など"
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
