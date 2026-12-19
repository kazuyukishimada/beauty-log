import { createClient } from '@/lib/supabase/server'
import type {
  CorrelationLog,
  CorrelationProduct,
  CorrelationUsage,
} from '@/lib/services/correlation-service'

/**
 * 相関分析に必要な自ユーザーのデータをまとめて取得する。
 * RLS に加えて user_id で明示的に絞り込む。
 */
export async function getCorrelationSource(userId: string): Promise<{
  products: CorrelationProduct[]
  logs: CorrelationLog[]
  usages: CorrelationUsage[]
}> {
  const supabase = await createClient()

  const [productsRes, logsRes, usagesRes] = await Promise.all([
    supabase
      .from('cosmetic_products')
      .select('id, name, brand')
      .eq('user_id', userId)
      .order('name'),
    supabase
      .from('daily_logs')
      .select('id, face_condition_score, hair_condition_score')
      .eq('user_id', userId),
    supabase
      .from('daily_log_products')
      .select('daily_log_id, product_id')
      .eq('user_id', userId),
  ])

  return {
    products: (productsRes.data ?? []) as CorrelationProduct[],
    logs: (logsRes.data ?? []) as CorrelationLog[],
    usages: (usagesRes.data ?? []) as CorrelationUsage[],
  }
}
