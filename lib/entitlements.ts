import type { UserPlan } from '@/types/profile'

/**
 * プラン別のエンティトルメント（権限・上限）定義。
 *
 * ここはクライアント／サーバー両方から import できる純粋な定義のみ。
 * 実際の判定（DB 参照を伴う enforce 系）は lib/repositories/entitlement.ts に置く。
 *
 * 料金設計:
 *  - 無料: 化粧品30件 / サロン5件 / リマインダー3件 / 閲覧は直近3ヶ月 / 相関分析・エクスポート不可
 *    （化粧品は毎日の記録で選ぶものなので、記録継続を妨げないよう上限を緩めている）
 *  - 有料: 各種上限なし / 全期間閲覧 / 相関分析・エクスポート可
 */

/** 件数上限の対象リソース */
export type LimitResource = 'cosmetics' | 'salons' | 'reminders'

/** 有料限定の機能フラグ */
export type PremiumFeature = 'correlation' | 'export'

export interface PlanLimits {
  /** 件数上限。null は無制限 */
  cosmetics: number | null
  salons: number | null
  reminders: number | null
  /** 閲覧可能な過去期間（月数）。null は無制限 */
  historyMonths: number | null
  /** 有料限定機能の利用可否 */
  features: Record<PremiumFeature, boolean>
}

export const PLAN_LIMITS: Record<UserPlan, PlanLimits> = {
  free: {
    cosmetics: 30,
    salons: 5,
    reminders: 3,
    historyMonths: 3,
    features: {
      correlation: false,
      export: false,
    },
  },
  premium: {
    cosmetics: null,
    salons: null,
    reminders: null,
    historyMonths: null,
    features: {
      correlation: true,
      export: true,
    },
  },
}

/** リソースの表示名（エラーメッセージ・UI 用） */
export const RESOURCE_LABELS: Record<LimitResource, string> = {
  cosmetics: '化粧品',
  salons: 'サロン',
  reminders: 'リマインダー',
}

export function getPlanLimits(plan: UserPlan): PlanLimits {
  return PLAN_LIMITS[plan] ?? PLAN_LIMITS.free
}

/** 指定リソースの上限件数（null は無制限） */
export function limitFor(plan: UserPlan, resource: LimitResource): number | null {
  return getPlanLimits(plan)[resource]
}

/** 有料限定機能を使えるか */
export function canUseFeature(plan: UserPlan, feature: PremiumFeature): boolean {
  return getPlanLimits(plan).features[feature] === true
}

/**
 * 閲覧可能な最古日付（YYYY-MM-DD）を返す。無制限プランは null。
 * 「直近 N ヶ月」を「当月を含む N ヶ月」とし、(N-1) ヶ月前の月初を下限とする。
 * 例) 基準日 2026-06-27 / N=3 → 2026-04-01
 *
 * @param plan ユーザープラン
 * @param now  基準日（既定は現在時刻）。テスト容易性のため引数化。
 */
export function getHistoryCutoffDate(plan: UserPlan, now: Date = new Date()): string | null {
  const months = getPlanLimits(plan).historyMonths
  if (months === null) return null

  const cutoff = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (months - 1), 1))
  const y = cutoff.getUTCFullYear()
  const m = String(cutoff.getUTCMonth() + 1).padStart(2, '0')
  return `${y}-${m}-01`
}

/**
 * (year, month) で指定された月が無料プランの閲覧範囲内かどうか。
 * 月単位クエリのガードに使う。
 */
export function isMonthWithinHistory(
  plan: UserPlan,
  year: number,
  month: number,
  now: Date = new Date()
): boolean {
  const cutoff = getHistoryCutoffDate(plan, now)
  if (cutoff === null) return true
  // 対象月の月末日 >= cutoff なら範囲内
  const monthEnd = `${year}-${String(month).padStart(2, '0')}-31`
  return monthEnd >= cutoff
}
