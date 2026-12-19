'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Crown, FlaskConical } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getCorrelationReport } from '@/app/actions/correlation'
import type { CorrelationReport, ProductCorrelation } from '@/types/correlation'

function formatScore(value: number | null): string {
  return value === null ? '—' : value.toFixed(1)
}

function formatDiff(value: number | null): string {
  if (value === null) return '—'
  if (value === 0) return '±0.0'
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}`
}

/** 差の向きは色だけでなく記号でも示す（色覚に依存しない） */
function diffClass(value: number | null): string {
  if (value === null || value === 0) return 'text-muted-foreground'
  return value > 0 ? 'text-emerald-600' : 'text-rose-600'
}

function CorrelationRow({ item, minSamples }: { item: ProductCorrelation; minSamples: number }) {
  return (
    <li className="rounded-lg border p-3 space-y-2" data-testid="correlation-row">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium truncate">{item.productName}</p>
          {item.brand && <p className="text-xs text-muted-foreground truncate">{item.brand}</p>}
        </div>
        <p className="shrink-0 text-xs text-muted-foreground">
          使用 {item.withCount}日 / 未使用 {item.withoutCount}日
        </p>
      </div>
      {item.hasEnoughData ? (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-md bg-muted/50 p-2">
            <p className="text-xs text-muted-foreground">肌スコア（使用日 / 未使用日）</p>
            <p>
              {formatScore(item.withAvgFace)} / {formatScore(item.withoutAvgFace)}{' '}
              <span className={`font-semibold ${diffClass(item.faceDiff)}`}>
                {formatDiff(item.faceDiff)}
              </span>
            </p>
          </div>
          <div className="rounded-md bg-muted/50 p-2">
            <p className="text-xs text-muted-foreground">髪スコア（使用日 / 未使用日）</p>
            <p>
              {formatScore(item.withAvgHair)} / {formatScore(item.withoutAvgHair)}{' '}
              <span className={`font-semibold ${diffClass(item.hairDiff)}`}>
                {formatDiff(item.hairDiff)}
              </span>
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          比較には使用日・未使用日がそれぞれ{minSamples}日以上必要です。記録が増えると表示されます。
        </p>
      )}
    </li>
  )
}

/**
 * コスメごとの相関分析（有料プラン限定）。
 * 「使った日」と「使わなかった日」のスコア平均を並べ、傾向として示す。
 * 効果や原因を断定する表現は使わない。
 */
export function ProductCorrelationCard() {
  const [report, setReport] = useState<CorrelationReport | null | undefined>(undefined)

  useEffect(() => {
    getCorrelationReport().then(setReport)
  }, [])

  return (
    <Card data-testid="correlation-card">
      <CardHeader>
        <CardTitle className="text-lg md:text-xl flex items-center gap-2">
          <FlaskConical className="w-5 h-5" />
          コスメと肌・髪スコアの傾向
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {report === undefined && (
          <p className="text-sm text-muted-foreground py-6 text-center">読み込み中...</p>
        )}

        {report === null && (
          <p className="text-sm text-muted-foreground py-6 text-center">データを取得できませんでした</p>
        )}

        {report?.status === 'locked' && (
          <div className="flex flex-col items-center gap-3 py-6 text-center" data-testid="correlation-locked">
            <Crown className="w-8 h-8 text-amber-500" />
            <p className="text-sm">
              コスメを使った日と使わなかった日で、記録したスコアにどんな傾向があるかを比べられます。
            </p>
            <p className="text-xs text-muted-foreground">有料プラン限定の機能です</p>
            <Link
              href="/settings"
              className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
            >
              プランを見る
            </Link>
          </div>
        )}

        {report?.status === 'ok' && report.items.length === 0 && (
          <p className="text-sm text-muted-foreground py-6 text-center">
            コスメを登録して、デイリーログで使用したコスメを記録すると表示されます
          </p>
        )}

        {report?.status === 'ok' && report.items.length > 0 && (
          <>
            <ul className="space-y-2">
              {report.items.map((item) => (
                <CorrelationRow key={item.productId} item={item} minSamples={report.minSamples} />
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              記録したスコアの平均を比べた傾向です。製品の効果を示すものではありません。
              肌の状態が気になる場合は医療機関にご相談ください。
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
