/** 製品ごとのコンディションスコア比較（相関分析）の1行 */
export interface ProductCorrelation {
  productId: string
  productName: string
  brand: string | null
  /** 使用した日の記録数 */
  withCount: number
  /** 使用しなかった日の記録数 */
  withoutCount: number
  /** 使用した日の肌スコア平均（記録なしは null） */
  withAvgFace: number | null
  withoutAvgFace: number | null
  withAvgHair: number | null
  withoutAvgHair: number | null
  /** 肌スコア平均の差（使用日 − 未使用日）。比較できない場合は null */
  faceDiff: number | null
  hairDiff: number | null
  /** 比較に十分な記録数があるか */
  hasEnoughData: boolean
}

export type CorrelationReport =
  | { status: 'locked' }
  | { status: 'ok'; minSamples: number; items: ProductCorrelation[] }
