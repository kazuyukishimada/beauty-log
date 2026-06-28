'use client'

import { useState, useEffect, useTransition } from 'react'
import { Trash2, Plus, Phone, MapPin, Globe, Pencil } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createSalon,
  getSalons,
  updateSalon,
  deleteSalon,
} from '@/app/actions/salon'
import { TREATMENT_CATEGORIES } from '@/lib/constants'
import PlanLimitBanner from '@/components/plan-limit-banner'

interface Salon {
  id: string
  name: string
  category: string
  phone: string | null
  address: string | null
  url: string | null
  memo: string | null
}

interface SalonsSectionProps {
  initialSalons: Salon[]
  onSalonsChange: (salons: Salon[]) => void
}

export function SalonsSection({
  initialSalons,
  onSalonsChange,
}: SalonsSectionProps) {
  const [salons, setSalons] = useState<Salon[]>(initialSalons)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSalonId, setEditingSalonId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [category, setCategory] = useState<string>(TREATMENT_CATEGORIES[0])
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [url, setUrl] = useState('')
  const [memo, setMemo] = useState('')

  useEffect(() => {
    onSalonsChange(salons)
  }, [salons, onSalonsChange])

  const refreshSalons = async () => {
    const data = await getSalons()
    setSalons(data)
  }

  const resetForm = () => {
    setName('')
    setCategory(TREATMENT_CATEGORIES[0])
    setPhone('')
    setAddress('')
    setUrl('')
    setMemo('')
    setErrorMessage(null)
    setEditingSalonId(null)
  }

  const openEditModal = (salon: Salon) => {
    setEditingSalonId(salon.id)
    setName(salon.name)
    setCategory(salon.category)
    setPhone(salon.phone ?? '')
    setAddress(salon.address ?? '')
    setUrl(salon.url ?? '')
    setMemo(salon.memo ?? '')
    setIsModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    const formData = new FormData()
    formData.set('name', name)
    formData.set('category', category)
    formData.set('phone', phone)
    formData.set('address', address)
    formData.set('url', url)
    formData.set('memo', memo)

    startTransition(async () => {
      let result
      if (editingSalonId) {
        result = await updateSalon(editingSalonId, formData)
      } else {
        result = await createSalon(formData)
      }
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      resetForm()
      setIsModalOpen(false)
      await refreshSalons()
    })
  }

  const handleDelete = (salonId: string) => {
    startTransition(async () => {
      const result = await deleteSalon(salonId)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      await refreshSalons()
    })
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg md:text-xl">サロン情報管理</CardTitle>
          <Button onClick={() => { resetForm(); setIsModalOpen(true) }} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            追加
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <PlanLimitBanner resource="salons" used={salons.length} />
          {salons.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {salons.map((salon) => (
                <div
                  key={salon.id}
                  className="rounded-md border p-3 text-sm space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{salon.name}</span>
                      <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        {salon.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(salon)}
                        disabled={isPending}
                        className="text-muted-foreground hover:text-blue-500 transition-colors"
                        aria-label="編集"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(salon.id)}
                        disabled={isPending}
                        className="text-muted-foreground hover:text-red-500 transition-colors"
                        aria-label="削除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {salon.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {salon.phone}
                      </span>
                    )}
                    {salon.address && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {salon.address}
                      </span>
                    )}
                    {salon.url && (
                      <a
                        href={salon.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        <Globe className="h-3 w-3" />
                        Webサイト
                      </a>
                    )}
                  </div>
                  {salon.memo && (
                    <p className="text-xs text-muted-foreground">{salon.memo}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              サロン情報はまだ登録されていません
            </p>
          )}
        </CardContent>
      </Card>

      {/* 追加/編集モーダル */}
      {isModalOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => { if (!isPending) { setIsModalOpen(false); resetForm() }}}
          />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>{editingSalonId ? 'サロン情報を編集' : 'サロンを追加'}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="salonName">サロン名</Label>
                    <Input
                      id="salonName"
                      type="text"
                      placeholder="例: ○○エステサロン"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="salonCategory">カテゴリ</Label>
                    <select
                      id="salonCategory"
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
                    <Label htmlFor="salonPhone">電話番号（任意）</Label>
                    <Input
                      id="salonPhone"
                      type="tel"
                      placeholder="例: 03-1234-5678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="salonAddress">住所（任意）</Label>
                    <Input
                      id="salonAddress"
                      type="text"
                      placeholder="例: 東京都渋谷区..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="salonUrl">URL（任意）</Label>
                    <Input
                      id="salonUrl"
                      type="url"
                      placeholder="例: https://..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="salonMemo">メモ（任意）</Label>
                    <Input
                      id="salonMemo"
                      type="text"
                      placeholder="担当者名など"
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
                      {isPending ? '保存中...' : editingSalonId ? '更新' : '追加'}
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
