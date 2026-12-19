'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Crown, Download } from 'lucide-react'
import { getPlanStatus } from '@/app/actions/plan'
import { EXPORT_TYPES, EXPORT_TYPE_LABELS } from '@/types/export'

/**
 * データのCSVエクスポート（有料プラン限定）。
 * ダウンロード自体は /api/export がサーバー側でプランを検証する。
 */
export default function ExportSection() {
  const [canExport, setCanExport] = useState<boolean | undefined>(undefined)

  useEffect(() => {
    getPlanStatus().then((s) => setCanExport(s?.limits.export ?? false))
  }, [])

  return (
    <Card data-testid="export-section">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="w-5 h-5" />
          データのエクスポート
        </CardTitle>
        <CardDescription>記録をCSVファイルでダウンロードできます（Excel・スプレッドシートで開けます）</CardDescription>
      </CardHeader>
      <CardContent>
        {canExport === undefined && <p className="text-sm text-muted-foreground">読み込み中...</p>}

        {canExport === false && (
          <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm" data-testid="export-locked">
            <Crown className="w-5 h-5 shrink-0 text-amber-500" />
            <span className="text-amber-800">エクスポートは有料プラン限定の機能です。</span>
          </div>
        )}

        {canExport === true && (
          <div className="flex flex-wrap gap-2">
            {EXPORT_TYPES.map((type) => (
              <a
                key={type}
                href={`/api/export?type=${type}`}
                download
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm hover:bg-muted"
                data-testid={`export-${type}`}
              >
                <Download className="w-4 h-4" />
                {EXPORT_TYPE_LABELS[type]}
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
