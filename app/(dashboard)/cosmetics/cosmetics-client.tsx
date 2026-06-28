'use client'

import { useState, useTransition } from 'react'
import { Plus, Trash2, Star, Pencil, Package } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { ProductFormModal } from './product-form-modal'
import {
  createCosmeticProduct,
  updateCosmeticProduct,
  deleteCosmeticProduct,
  getCosmeticProducts,
} from '@/app/actions/cosmetic-product'
import { COSMETIC_CATEGORY_LABELS } from '@/lib/constants'
import PlanLimitBanner from '@/components/plan-limit-banner'
import type { CosmeticProduct } from '@/types/cosmetic-product'

interface CosmeticsClientProps {
  initialProducts: CosmeticProduct[]
}

const CATEGORY_COLORS: Record<string, string> = {
  skincare: 'bg-pink-100 text-pink-800',
  haircare: 'bg-blue-100 text-blue-800',
  makeup: 'bg-orange-100 text-orange-800',
  body: 'bg-green-100 text-green-800',
  other: 'bg-gray-100 text-gray-800',
}

export default function CosmeticsClient({ initialProducts }: CosmeticsClientProps) {
  const [products, setProducts] = useState<CosmeticProduct[]>(initialProducts)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<CosmeticProduct | null>(null)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterActive, setFilterActive] = useState<boolean | null>(null)
  // 削除確認ダイアログ
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null)

  const refreshProducts = async () => {
    const data = await getCosmeticProducts()
    setProducts(data)
  }

  const handleCreate = (formData: FormData) => {
    setErrorMessage(null)
    startTransition(async () => {
      const result = await createCosmeticProduct(formData)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      setIsAddModalOpen(false)
      await refreshProducts()
    })
  }

  const handleUpdate = (product: CosmeticProduct) => (formData: FormData) => {
    setErrorMessage(null)
    startTransition(async () => {
      const result = await updateCosmeticProduct(product.id, formData)
      if ('error' in result) {
        setErrorMessage(result.error)
        return
      }
      setEditingProduct(null)
      await refreshProducts()
    })
  }

  const handleDeleteConfirm = () => {
    if (!deletingProductId) return
    startTransition(async () => {
      const result = await deleteCosmeticProduct(deletingProductId)
      if ('error' in result) {
        setErrorMessage(result.error)
      } else {
        await refreshProducts()
      }
      setDeletingProductId(null)
    })
  }

  const filteredProducts = products.filter((p) => {
    if (filterCategory !== 'all' && p.category !== filterCategory) return false
    if (filterActive === true && !p.is_active) return false
    if (filterActive === false && p.is_active) return false
    return true
  })

  const activeCount = products.filter((p) => p.is_active).length

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">コスメ管理</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {products.length}件 / 使用中 {activeCount}件
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-1" />
          追加
        </Button>
      </div>

      {/* 無料プランの上限案内 */}
      <PlanLimitBanner resource="cosmetics" used={products.length} />

      {/* フィルター */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              {['all', 'skincare', 'haircare', 'makeup', 'body', 'other'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterCategory === cat
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {cat === 'all' ? 'すべて' : COSMETIC_CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {([null, true, false] as const).map((val) => (
                <button
                  key={String(val)}
                  onClick={() => setFilterActive(val)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterActive === val
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {val === null ? '使用状況: すべて' : val ? '使用中のみ' : '終了済のみ'}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 製品リスト */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={() => setEditingProduct(product)}
              onDelete={() => setDeletingProductId(product.id)}
              isPending={isPending}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">
              {products.length === 0 ? '製品がまだ登録されていません' : '条件に合う製品がありません'}
            </p>
          </CardContent>
        </Card>
      )}

      {errorMessage && (
        <p className="text-sm text-red-500 text-center">{errorMessage}</p>
      )}

      {/* 削除確認ダイアログ */}
      <AlertDialog
        open={!!deletingProductId}
        onOpenChange={(open) => { if (!open) setDeletingProductId(null) }}
        title="製品を削除しますか？"
        description="この操作は元に戻せません。製品の記録がすべて削除されます。"
        confirmLabel="削除"
        cancelLabel="キャンセル"
        onConfirm={handleDeleteConfirm}
        destructive
      />

      {/* 追加モーダル */}
      {isAddModalOpen && (
        <ProductFormModal
          onSubmit={handleCreate}
          onClose={() => { setIsAddModalOpen(false); setErrorMessage(null) }}
          isPending={isPending}
          errorMessage={errorMessage}
        />
      )}

      {/* 編集モーダル */}
      {editingProduct && (
        <ProductFormModal
          initialData={editingProduct}
          onSubmit={handleUpdate(editingProduct)}
          onClose={() => { setEditingProduct(null); setErrorMessage(null) }}
          isPending={isPending}
          errorMessage={errorMessage}
        />
      )}
    </div>
  )
}

// ─── 製品カード ───────────────────────────────────────────────

function ProductCard({
  product,
  onEdit,
  onDelete,
  isPending,
}: {
  product: CosmeticProduct
  onEdit: () => void
  onDelete: () => void
  isPending: boolean
}) {
  const categoryColor = CATEGORY_COLORS[product.category] ?? 'bg-gray-100 text-gray-800'
  const isInactive = !product.is_active

  return (
    <Card className={`relative transition-all ${isInactive ? 'opacity-60 grayscale' : ''}`}>
      <CardHeader className="pb-2 pr-20">
        <div className="flex items-start gap-2 flex-wrap">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${categoryColor}`}>
            {COSMETIC_CATEGORY_LABELS[product.category] ?? product.category}
          </span>
          {isInactive && (
            <Badge variant="outline" className="text-xs border-muted-foreground/40 text-muted-foreground">
              使用終了
            </Badge>
          )}
        </div>
        <CardTitle className="text-base leading-snug mt-1">{product.name}</CardTitle>
        {product.brand && (
          <p className="text-xs text-muted-foreground">{product.brand}</p>
        )}
      </CardHeader>

      {/* 操作ボタン */}
      <div className="absolute top-3 right-3 flex gap-1">
        <button
          type="button"
          onClick={onEdit}
          disabled={isPending}
          className="text-muted-foreground hover:text-foreground transition-colors p-1"
          aria-label="編集"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isPending}
          className="text-muted-foreground hover:text-destructive transition-colors p-1"
          aria-label="削除"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <CardContent className="pt-0 space-y-2">
        {/* 評価 */}
        {product.rating != null && (
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-3.5 w-3.5 ${
                  n <= product.rating! ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200'
                }`}
              />
            ))}
          </div>
        )}

        {/* 残量バー */}
        {product.remaining_amount != null && (
          <div className="space-y-0.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>残量</span>
              <span>{product.remaining_amount}%</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-pink-400 rounded-full transition-all"
                style={{ width: `${product.remaining_amount}%` }}
              />
            </div>
          </div>
        )}

        {/* メタ情報 */}
        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
          {product.price != null && (
            <span>¥{product.price.toLocaleString()}</span>
          )}
          {product.purchase_date && (
            <span>
              購入: {format(new Date(product.purchase_date + 'T00:00:00'), 'yyyy/M/d', { locale: ja })}
            </span>
          )}
          {product.opened_date && (
            <span>
              開封: {format(new Date(product.opened_date + 'T00:00:00'), 'yyyy/M/d', { locale: ja })}
            </span>
          )}
          {product.expiry_date && (
            <span className={
              new Date(product.expiry_date) < new Date() ? 'text-red-500' : ''
            }>
              期限: {format(new Date(product.expiry_date + 'T00:00:00'), 'yyyy/M/d', { locale: ja })}
            </span>
          )}
        </div>

        {product.memo && (
          <p className="text-xs text-muted-foreground line-clamp-2">{product.memo}</p>
        )}
      </CardContent>
    </Card>
  )
}
