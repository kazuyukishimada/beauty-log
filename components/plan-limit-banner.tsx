'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Crown } from 'lucide-react'
import { getPlanStatus } from '@/app/actions/plan'
import type { LimitResource } from '@/lib/entitlements'

interface PlanLimitBannerProps {
  resource: LimitResource
  /** 現在の登録件数 */
  used: number
}

const RESOURCE_LABELS: Record<LimitResource, string> = {
  cosmetics: '化粧品',
  salons: 'サロン',
  reminders: 'リマインダー',
}

/**
 * 無料プランで上限に近づいた／到達したときに表示するアップグレード導線。
 * 上限が無い（有料）場合や十分余裕がある場合は何も表示しない。
 */
export default function PlanLimitBanner({ resource, used }: PlanLimitBannerProps) {
  const [limit, setLimit] = useState<number | null | undefined>(undefined)

  useEffect(() => {
    getPlanStatus().then((s) => setLimit(s ? s.limits[resource] : null))
  }, [resource])

  // 取得前 or 無制限プランは非表示
  if (limit === undefined || limit === null) return null

  const remaining = limit - used
  // 残り1件以下になったら表示
  if (remaining > 1) return null

  const atLimit = remaining <= 0
  const label = RESOURCE_LABELS[resource]

  return (
    <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
      <Crown className="w-5 h-5 shrink-0 text-amber-500" />
      <div className="flex-1">
        <span className="font-medium text-amber-800">
          {atLimit
            ? `無料プランの${label}上限（${limit}件）に達しました`
            : `無料プランの${label}上限まであと${remaining}件です`}
        </span>
        <span className="text-amber-700">
          {' '}有料プランにアップグレードすると無制限になります。
        </span>
      </div>
      <Link
        href="/settings"
        className="shrink-0 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
      >
        アップグレード
      </Link>
    </div>
  )
}
