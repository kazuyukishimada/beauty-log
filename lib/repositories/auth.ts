import { createClient } from '@/lib/supabase/server'

/**
 * 現在のログインユーザーを取得
 */
export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

/**
 * ログイン
 */
export async function loginUser(email: string, password: string) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  
  if (error) {
    return { error: error.message }
  }
  
  return { success: true }
}

/**
 * サインアップ
 */
export async function signupUser(
  email: string,
  password: string,
  name: string,
  emailRedirectTo?: string
) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name,
      },
      emailRedirectTo,
    },
  })
  
  if (error) {
    return { error: error.message }
  }
  
  return { success: true }
}

/**
 * ログアウト
 */
export async function logoutUser() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

/**
 * パスワードリセットメールを送信
 * redirectTo には /auth/callback を指定し、コールバックで /reset-password へ遷移させる。
 */
export async function sendPasswordResetEmail(email: string, redirectTo: string) {
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

/**
 * ログイン中ユーザーのパスワードを更新（リセットフローの最終ステップ）
 */
export async function updateUserPassword(password: string) {
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
