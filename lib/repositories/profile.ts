import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/types/profile'

/**
 * 現在のログインユーザーのプロフィールを取得
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    return null
  }

  return data as Profile
}

/**
 * プロフィールの表示名を更新（role は RLS/トリガーで変更不可）
 */
export async function updateProfileName(name: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '認証が必要です' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ name })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
