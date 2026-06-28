'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { logoutUser } from '@/lib/repositories/auth'
import { redirect } from 'next/navigation'

/**
 * アカウントの完全削除（退会）
 *
 * auth.users を削除すると、各テーブルの user_id 外部キーが
 * ON DELETE CASCADE で設定されているため、関連データもすべて削除される
 * （daily_logs, profiles, salons, beauty_expenses, ... など）。
 */
export async function deleteAccount(): Promise<{ error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '認証が必要です' }
  }

  let admin
  try {
    admin = createAdminClient()
  } catch (e) {
    console.error('Admin client init error:', e)
    return {
      error:
        'サーバー側の設定が不足しているため退会処理を実行できません。管理者にお問い合わせください。',
    }
  }

  // ユーザー本体を削除（CASCADE で関連データも削除される）
  const { error } = await admin.auth.admin.deleteUser(user.id)

  if (error) {
    console.error('Delete user error:', error)
    return { error: '退会処理に失敗しました。時間をおいて再度お試しください。' }
  }

  // セッションを破棄してトップへ
  await logoutUser()
  redirect('/?deleted=1')
}
