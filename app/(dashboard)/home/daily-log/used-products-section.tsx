'use client'

import { Package, X } from 'lucide-react'
import type { CosmeticProduct, UsedFor } from '@/types/cosmetic-product'
import { COSMETIC_CATEGORY_LABELS } from '@/lib/constants'

interface UsedProductItem {
  productId: string
  usedFor: UsedFor
}

interface UsedProductsSectionProps {
  activeProducts: CosmeticProduct[]
  selectedProducts: UsedProductItem[]
  onToggle: (productId: string, usedFor: UsedFor) => void
}

const USED_FOR_OPTIONS: { value: UsedFor; label: string }[] = [
  { value: 'face', label: '顔' },
  { value: 'hair', label: '髪' },
  { value: 'body', label: 'ボディ' },
]

export function UsedProductsSection({
  activeProducts,
  selectedProducts,
  onToggle,
}: UsedProductsSectionProps) {
  if (activeProducts.length === 0) return null

  const isSelected = (productId: string, usedFor: UsedFor) =>
    selectedProducts.some((p) => p.productId === productId && p.usedFor === usedFor)

  const selectedCount = selectedProducts.length

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <Package className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">今日使った製品</h3>
        {selectedCount > 0 && (
          <span className="text-xs bg-pink-100 text-pink-700 rounded-full px-2 py-0.5">
            {selectedCount}件
          </span>
        )}
      </div>

      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {activeProducts.map((product) => {
          const categoryLabel = COSMETIC_CATEGORY_LABELS[product.category] ?? product.category
          const selectedUsedFors = selectedProducts
            .filter((p) => p.productId === product.id)
            .map((p) => p.usedFor)

          return (
            <div key={product.id} className="rounded-md border p-2.5 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium leading-tight">{product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {categoryLabel}
                    {product.brand ? ` · ${product.brand}` : ''}
                  </p>
                </div>
                {selectedUsedFors.length > 0 && (
                  <div className="flex gap-1 flex-wrap justify-end">
                    {selectedUsedFors.map((uf) => (
                      <button
                        key={uf}
                        type="button"
                        onClick={() => onToggle(product.id, uf)}
                        className="flex items-center gap-0.5 text-xs bg-pink-500 text-white rounded-full px-2 py-0.5"
                      >
                        {USED_FOR_OPTIONS.find((o) => o.value === uf)?.label}
                        <X className="h-2.5 w-2.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 使用箇所ボタン（未選択のもの） */}
              <div className="flex gap-1 flex-wrap">
                {USED_FOR_OPTIONS.filter((o) => !isSelected(product.id, o.value)).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onToggle(product.id, option.value)}
                    className="text-xs border rounded-full px-2 py-0.5 text-muted-foreground hover:border-pink-400 hover:text-pink-600 transition-colors"
                  >
                    + {option.label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
