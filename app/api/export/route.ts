import { NextRequest, NextResponse } from 'next/server'
import { requireFeature } from '@/lib/repositories/entitlement'
import { getExportTable } from '@/lib/repositories/export'
import { toCsv } from '@/lib/services/export-service'
import { isExportType } from '@/types/export'

/**
 * CSV エクスポート（有料プラン限定）
 * GET /api/export?type=daily-logs|expenses|treatments
 */
export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get('type')
  if (!isExportType(type)) {
    return NextResponse.json({ error: 'エクスポートの種類が不正です' }, { status: 400 })
  }

  const gate = await requireFeature('export')
  if (!gate.ok) {
    const status = gate.reason === 'unauthenticated' ? 401 : 403
    return NextResponse.json({ error: gate.error }, { status })
  }

  const table = await getExportTable(gate.userId, type)
  const csv = toCsv(table.headers, table.rows)
  const date = new Date().toISOString().slice(0, 10)

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="beauty-log-${type}-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
