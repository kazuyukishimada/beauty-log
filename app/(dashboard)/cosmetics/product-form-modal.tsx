'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Star } from 'lucide-react'
import { COSMETIC_CATEGORIES } from '@/lib/constants'
import type { CosmeticProduct } from '@/types/cosmetic-product'

interface ProductFormModalProps {
  initialData?: CosmeticProduct
  onSubmit: (formData: FormData) => void | Promise<void>
  onClose: () => void
  isPending: boolean
  errorMessage: string | null
}

export function ProductFormModal({
  initialData,
  onSubmit,
  onClose,
  isPending,
  errorMessage,
}: ProductFormModalProps) {
  const [name, setName] = useState(initialData?.name ?? '')
  const [brand, setBrand] = useState(initialData?.brand ?? '')
  const [category, setCategory] = useState(initialData?.category ?? 'skincare')
  const [ingredients, setIngredients] = useState(initialData?.ingredients ?? '')
  const [purchaseDate, setPurchaseDate] = useState(initialData?.purchase_date ?? '')
  const [openedDate, setOpenedDate] = useState(initialData?.opened_date ?? '')
  const [expiryDate, setExpiryDate] = useState(initialData?.expiry_date ?? '')
  const [remainingAmount, setRemainingAmount] = useState(
    initialData?.remaining_amount?.toString() ?? ''
  )
  const [price, setPrice] = useState(initialData?.price?.toString() ?? '')
  const [rating, setRating] = useState<number | null>(initialData?.rating ?? null)
  const [memo, setMemo] = useState(initialData?.memo ?? '')
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData()
    formData.set('name', name)
    if (brand) formData.set('brand', brand)
    formData.set('category', category)
    if (ingredients) formData.set('ingredients', ingredients)
    if (purchaseDate) formData.set('purchaseDate', purchaseDate)
    if (openedDate) formData.set('openedDate', openedDate)
    if (expiryDate) formData.set('expiryDate', expiryDate)
    if (remainingAmount) formData.set('remainingAmount', remainingAmount)
    if (price) formData.set('price', price)
    if (rating) formData.set('rating', String(rating))
    if (memo) formData.set('memo', memo)
    formData.set('isActive', String(isActive))
    onSubmit(formData)
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={() => !isPending && onClose()}
      />
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <Card>
          <CardHeader>
            <CardTitle>{initialData ? '製品を編集' : '製品を追加'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* 製品名 */}
              <div className="space-y-1">
                <Label htmlFor="productName">製品名 *</Label>
                <Input
                  id="productName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例: ラロッシュポゼ 化粧水"
                  required
                />
              </div>

              {/* ブランド */}
              <div className="space-y-1">
                <Label htmlFor="productBrand">ブランド（任意）</Label>
                <Input
                  id="productBrand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="例: La Roche-Posay"
                />
              </div>

              {/* カテゴリ */}
              <div className="space-y-1">
                <Label htmlFor="productCategory">カテゴリ *</Label>
                <select
                  id="productCategory"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {COSMETIC_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              {/* 価格 */}
              <div className="space-y-1">
                <Label htmlFor="productPrice">購入価格（任意）</Label>
                <Input
                  id="productPrice"
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="例: 2500"
                />
              </div>

              {/* 購入日 */}
              <div className="space-y-1">
                <Label htmlFor="productPurchaseDate">購入日（任意）</Label>
                <Input
                  id="productPurchaseDate"
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                />
              </div>

              {/* 開封日 */}
              <div className="space-y-1">
                <Label htmlFor="productOpenedDate">開封日（任意）</Label>
                <Input
                  id="productOpenedDate"
                  type="date"
                  value={openedDate}
                  onChange={(e) => setOpenedDate(e.target.value)}
                />
              </div>

              {/* 使用期限 */}
              <div className="space-y-1">
                <Label htmlFor="productExpiryDate">使用期限（任意）</Label>
                <Input
                  id="productExpiryDate"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>

              {/* 残量 */}
              <div className="space-y-1">
                <Label htmlFor="productRemaining">
                  残量 {remainingAmount ? `${remainingAmount}%` : '（任意）'}
                </Label>
                <input
                  id="productRemaining"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={remainingAmount || 0}
                  onChange={(e) => setRemainingAmount(e.target.value)}
                  className="w-full accent-pink-500"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              {/* 評価 */}
              <div className="space-y-1">
                <Label>評価（任意）</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(rating === n ? null : n)}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          rating != null && n <= rating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* 成分 */}
              <div className="space-y-1">
                <Label htmlFor="productIngredients">成分メモ（任意）</Label>
                <Textarea
                  id="productIngredients"
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  placeholder="気になる成分など"
                  rows={2}
                />
              </div>

              {/* メモ */}
              <div className="space-y-1">
                <Label htmlFor="productMemo">メモ（任意）</Label>
                <Textarea
                  id="productMemo"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="使用感など"
                  rows={2}
                />
              </div>

              {/* 使用中フラグ */}
              <div className="flex items-center gap-2">
                <input
                  id="productIsActive"
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-pink-500"
                />
                <Label htmlFor="productIsActive">現在使用中</Label>
              </div>

              {errorMessage && (
                <p className="text-sm text-red-500">{errorMessage}</p>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isPending}
                  className="flex-1"
                >
                  キャンセル
                </Button>
                <Button type="submit" disabled={isPending} className="flex-1">
                  {isPending ? '保存中...' : initialData ? '更新' : '追加'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
