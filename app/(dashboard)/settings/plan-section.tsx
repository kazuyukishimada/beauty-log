'use client'

import { useEffect, useState, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Crown, Check } from 'lucide-react'
import { getPlanStatus, setMyPlanForDev, type PlanStatus } from '@/app/actions/plan'

function UsageRow({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  const unlimited = limit === null
  const atLimit = !unlimited && used >= limit
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={atLimit ? 'font-semibold text-amber-600' : 'font-medium'}>
        {used}
        {unlimited ? ' 件（無制限）' : ` / ${limit} 件`}
      </span>
    </div>
  )
}

export default function PlanSection() {
  const [status, setStatus] = useState<PlanStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition()

  const load = async () => {
    const s = await getPlanStatus()
    setStatus(s)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const handleSwitch = (plan: 'free' | 'premium') => {
    startTransition(async () => {
      await setMyPlanForDev(plan)
      await load()
    })
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>プラン</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">読み込み中...</p>
        </CardContent>
      </Card>
    )
  }

  if (!status) return null

  const isPremium = status.plan === 'premium'

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Crown className={isPremium ? 'w-5 h-5 text-amber-500' : 'w-5 h-5 text-muted-foreground'} />
              プラン
            </CardTitle>
            <CardDescription>現在のご利用プランと利用状況</CardDescription>
          </div>
          <Badge variant={isPremium ? 'default' : 'secondary'}>
            {isPremium ? '有料プラン' : '無料プラン'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* 利用状況 */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">利用状況</h3>
          <UsageRow label="化粧品" used={status.usage.cosmetics} limit={status.limits.cosmetics} />
          <UsageRow label="サロン" used={status.usage.salons} limit={status.limits.salons} />
          <UsageRow label="リマインダー" used={status.usage.reminders} limit={status.limits.reminders} />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">記録の閲覧期間</span>
            <span className="font-medium">
              {status.limits.historyMonths === null ? '全期間' : `直近${status.limits.historyMonths}ヶ月`}
            </span>
          </div>
        </div>

        {/* 有料特典 */}
        {!isPremium && (
          <div className="space-y-2 rounded-lg bg-amber-50 p-4">
            <h3 className="text-sm font-semibold flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" />
              有料プランの特典
            </h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-amber-500" />化粧品・サロン・リマインダーが無制限</li>
              <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-amber-500" />全期間の記録を閲覧</li>
              <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-amber-500" />製品の相関分析・エクスポート</li>
            </ul>
          </div>
        )}

        {/* 開発用プラン切替（課金連携の実装までの動作確認用） */}
        {status.devToggleEnabled && (
          <div className="space-y-2 rounded-lg border border-dashed p-4">
            <p className="text-xs text-muted-foreground">
              開発用: プランを手動で切り替えます（課金連携の実装後はこのトグルは無効になります）。
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={!isPremium ? 'default' : 'outline'}
                disabled={isPending || !isPremium}
                onClick={() => handleSwitch('free')}
              >
                無料プランにする
              </Button>
              <Button
                size="sm"
                variant={isPremium ? 'default' : 'outline'}
                disabled={isPending || isPremium}
                onClick={() => handleSwitch('premium')}
              >
                有料プランにする
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
