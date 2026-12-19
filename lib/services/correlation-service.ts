import type { ProductCorrelation } from '@/types/correlation'

/** 比較に必要な最小記録数（使用日・未使用日それぞれ） */
export const CORRELATION_MIN_SAMPLES = 3

export interface CorrelationLog {
  id: string
  face_condition_score: number | null
  hair_condition_score: number | null
}

export interface CorrelationUsage {
  daily_log_id: string
  product_id: string
}

export interface CorrelationProduct {
  id: string
  name: string
  brand: string | null
}

function average(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null)
  if (valid.length === 0) return null
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100
}

function diff(a: number | null, b: number | null): number | null {
  if (a === null || b === null) return null
  return Math.round((a - b) * 100) / 100
}

/**
 * 製品ごとに「使った日」と「使わなかった日」のスコア平均を比較する。
 *
 * 表示は傾向の記述にとどめ、効果を断定しない（薬機法・診断的表現への配慮）。
 * 並び順: 比較できる製品を先に、肌スコア差の絶対値が大きい順。
 */
export function buildProductCorrelations(
  products: CorrelationProduct[],
  logs: CorrelationLog[],
  usages: CorrelationUsage[],
  minSamples: number = CORRELATION_MIN_SAMPLES
): ProductCorrelation[] {
  const logIds = new Set(logs.map((l) => l.id))
  const usedLogIdsByProduct = new Map<string, Set<string>>()
  for (const u of usages) {
    if (!logIds.has(u.daily_log_id)) continue
    const set = usedLogIdsByProduct.get(u.product_id) ?? new Set<string>()
    set.add(u.daily_log_id)
    usedLogIdsByProduct.set(u.product_id, set)
  }

  const items = products.map((p): ProductCorrelation => {
    const used = usedLogIdsByProduct.get(p.id) ?? new Set<string>()
    const withLogs = logs.filter((l) => used.has(l.id))
    const withoutLogs = logs.filter((l) => !used.has(l.id))

    const withAvgFace = average(withLogs.map((l) => l.face_condition_score))
    const withoutAvgFace = average(withoutLogs.map((l) => l.face_condition_score))
    const withAvgHair = average(withLogs.map((l) => l.hair_condition_score))
    const withoutAvgHair = average(withoutLogs.map((l) => l.hair_condition_score))

    return {
      productId: p.id,
      productName: p.name,
      brand: p.brand,
      withCount: withLogs.length,
      withoutCount: withoutLogs.length,
      withAvgFace,
      withoutAvgFace,
      withAvgHair,
      withoutAvgHair,
      faceDiff: diff(withAvgFace, withoutAvgFace),
      hairDiff: diff(withAvgHair, withoutAvgHair),
      hasEnoughData: withLogs.length >= minSamples && withoutLogs.length >= minSamples,
    }
  })

  return items.sort((a, b) => {
    if (a.hasEnoughData !== b.hasEnoughData) return a.hasEnoughData ? -1 : 1
    return Math.abs(b.faceDiff ?? 0) - Math.abs(a.faceDiff ?? 0)
  })
}
