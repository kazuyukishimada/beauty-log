import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/**
 * 管理操作用の Supabase クライアント（service_role）
 *
 * ⚠️ service_role キーは RLS をバイパスする強力な権限を持つため、
 * 必ずサーバー側（server action / route handler）でのみ使用すること。
 * クライアントへ絶対に渡さない。
 *
 * 必要な環境変数: SUPABASE_SERVICE_ROLE_KEY
 * （Supabase ダッシュボード > Project Settings > API > service_role secret）
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY が設定されていません。.env.local に追加してください。'
    )
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
