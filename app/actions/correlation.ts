'use server'

import { requireFeature } from '@/lib/repositories/entitlement'
import { getCorrelationSource } from '@/lib/repositories/correlation'
import {
  CORRELATION_MIN_SAMPLES,
  buildProductCorrelations,
} from '@/lib/services/correlation-service'
import type { CorrelationReport } from '@/types/correlation'

/**
 * コスメごとの相関分析レポートを取得する（有料プラン限定）。
 * 無料プランでは中身を返さず locked を返す（サーバー側で強制）。
 */
export async function getCorrelationReport(): Promise<CorrelationReport | null> {
  const gate = await requireFeature('correlation')
  if (!gate.ok) {
    return gate.reason === 'unauthenticated' ? null : { status: 'locked' }
  }

  const { products, logs, usages } = await getCorrelationSource(gate.userId)
  return {
    status: 'ok',
    minSamples: CORRELATION_MIN_SAMPLES,
    items: buildProductCorrelations(products, logs, usages),
  }
}
