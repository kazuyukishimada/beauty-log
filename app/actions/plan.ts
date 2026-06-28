'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentPlan } from '@/lib/repositories/entitlement'
import { getPlanLimits } from '@/lib/entitlements'
import type { UserPlan } from '@/types/profile'

export interface PlanStatus {
  plan: UserPlan
  limits: {
    cosmetics: number | null
    salons: number | null
    reminders: number | null
    historyMonths: number | null
    correlation: boolean
    export: boolean
  }
  usage: {
    cosmetics: number
    salons: number
    reminders: number
  }
  /** 開発用プラン切替トグルを表示してよいか */
  devToggleEnabled: boolean
}

/**
 * 現在のプラン状態（プラン種別・上限・利用件数）を取得する。
 * 設定画面や各機能画面の出し分けに使う。
 */
export async function getPlanStatus(): Promise<PlanStatus | null> {
  const current = await getCurrentPlan()
  if (!current) return null

  const supabase = await createClient()
  const [cosmetics, salons, reminders] = await Promise.all([
    supabase.from('cosmetic_products').select('id', { count: 'exact', head: true }).eq('user_id', current.userId),
    supabase.from('salons').select('id', { count: 'exact', head: true }).eq('user_id', current.userId),
    supabase.from('treatment_reminders').select('id', { count: 'exact', head: true }).eq('user_id', current.userId),
  ])

  const limits = getPlanLimits(current.plan)

  return {
    plan: current.plan,
    limits: {
      cosmetics: limits.cosmetics,
      salons: limits.salons,
      reminders: limits.reminders,
      historyMonths: limits.historyMonths,
      correlation: limits.features.correlation,
      export: limits.features.export,
    },
    usage: {
      cosmetics: cosmetics.count ?? 0,
      salons: salons.count ?? 0,
      reminders: reminders.count ?? 0,
    },
    devToggleEnabled: isDevToggleEnabled(),
  }
}

/**
 * 開発用のプラン切替が有効か。
 * 本番では無効。課金連携を実装するまでの動作確認用。
 */
function isDevToggleEnabled(): boolean {
  return (
    process.env.NODE_ENV !== 'production' ||
    process.env.NEXT_PUBLIC_ENABLE_DEV_PLAN_TOGGLE === 'true'
  )
}

/**
 * 【開発用】自分のプランを切り替える。
 *
 * plan カラムは RLS / トリガーにより service_role 以外から変更できないため、
 * admin client（service_role）経由で更新する。
 * 課金連携を実装したら、この処理は Webhook（決済成功イベント）に置き換える。
 */
export async function setMyPlanForDev(plan: UserPlan): Promise<{ error?: string; success?: boolean }> {
  if (!isDevToggleEnabled()) {
    return { error: 'この操作は許可されていません' }
  }

  const current = await getCurrentPlan()
  if (!current) return { error: '認証が必要です' }

  if (plan !== 'free' && plan !== 'premium') {
    return { error: '不正なプランです' }
  }

  let admin
  try {
    admin = createAdminClient()
  } catch {
    return { error: 'サーバー側の設定が不足しています（SUPABASE_SERVICE_ROLE_KEY）' }
  }

  const { error } = await admin.from('profiles').update({ plan }).eq('id', current.userId)
  if (error) {
    return { error: 'プランの更新に失敗しました' }
  }
  return { success: true }
}
