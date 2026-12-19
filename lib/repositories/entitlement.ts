import { createClient } from '@/lib/supabase/server'
import type { UserPlan } from '@/types/profile'
import {
  type LimitResource,
  type PremiumFeature,
  RESOURCE_LABELS,
  canUseFeature,
  getHistoryCutoffDate,
  limitFor,
} from '@/lib/entitlements'

/** リソース → テーブル名のマッピング（件数カウント用） */
const RESOURCE_TABLE: Record<LimitResource, string> = {
  cosmetics: 'cosmetic_products',
  salons: 'salons',
  reminders: 'treatment_reminders',
}

export interface CurrentPlan {
  userId: string
  plan: UserPlan
}

/**
 * 現在のログインユーザーと、その課金プランを取得する。
 * 未ログイン時は null。profiles が無い／plan 未設定なら 'free' とみなす。
 */
export async function getCurrentPlan(): Promise<CurrentPlan | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  const plan: UserPlan = data?.plan === 'premium' ? 'premium' : 'free'
  return { userId: user.id, plan }
}

/** enforce 系の戻り値: 成功なら userId/plan、失敗なら error */
export type EntitlementResult =
  | { ok: true; userId: string; plan: UserPlan }
  | { ok: false; error: string; reason: EntitlementDenyReason }

/** 拒否理由（呼び出し側での出し分け用） */
export type EntitlementDenyReason =
  | 'unauthenticated'
  | 'premium_required'
  | 'limit_reached'
  | 'check_failed'

/**
 * 有料限定機能の利用可否をサーバー側で判定する。
 * 各サーバーアクションの入口（getCurrentUser 相当の直後）で参照する。
 */
export async function requireFeature(feature: PremiumFeature): Promise<EntitlementResult> {
  const current = await getCurrentPlan()
  if (!current) return { ok: false, error: '認証が必要です', reason: 'unauthenticated' }

  if (!canUseFeature(current.plan, feature)) {
    return { ok: false, error: 'この機能は有料プラン限定です', reason: 'premium_required' }
  }
  return { ok: true, userId: current.userId, plan: current.plan }
}

/**
 * 件数上限を超えていないかをサーバー側で判定する。
 * 新規作成アクションの入口で呼び、ok=false ならエラーを返して作成を中止する。
 * クライアント側の出し分けだけでは回避されるため、必ずここで強制する。
 */
export async function enforceLimit(resource: LimitResource): Promise<EntitlementResult> {
  const current = await getCurrentPlan()
  if (!current) return { ok: false, error: '認証が必要です', reason: 'unauthenticated' }

  const limit = limitFor(current.plan, resource)
  // 無制限プランは即許可
  if (limit === null) return { ok: true, userId: current.userId, plan: current.plan }

  const supabase = await createClient()
  const { count, error } = await supabase
    .from(RESOURCE_TABLE[resource])
    .select('id', { count: 'exact', head: true })
    .eq('user_id', current.userId)

  if (error) {
    return { ok: false, error: '上限チェックに失敗しました', reason: 'check_failed' }
  }

  if ((count ?? 0) >= limit) {
    return {
      ok: false,
      error: `無料プランでは${RESOURCE_LABELS[resource]}は${limit}件までです。有料プランにアップグレードすると無制限になります。`,
      reason: 'limit_reached',
    }
  }

  return { ok: true, userId: current.userId, plan: current.plan }
}

/**
 * 無料プランの閲覧期間下限（YYYY-MM-DD）を返す。無制限なら null。
 * 読み取りアクションで日付フィルタに使う。
 */
export async function getCurrentHistoryCutoff(): Promise<string | null> {
  const current = await getCurrentPlan()
  if (!current) return null
  return getHistoryCutoffDate(current.plan)
}
