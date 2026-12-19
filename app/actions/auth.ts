'use server'

import {
  loginUser,
  signupUser,
  logoutUser,
  sendPasswordResetEmail,
  updateUserPassword,
} from '@/lib/repositories/auth'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

/**
 * リクエストヘッダーからオリジン（例: https://example.com）を取得
 */
/**
 * 確認メール・パスワード再設定メールのリンク先に使うオリジン。
 *
 * リクエストの Origin / Host ヘッダは送信者が書き換えられるため、
 * 本番では NEXT_PUBLIC_SITE_URL（例: https://beauty-log.example.com）を必ず使う。
 * 未設定のときだけ、開発環境に限ってヘッダから組み立てる。
 */
async function getOrigin() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  if (siteUrl) return siteUrl.replace(/\/$/, '')

  if (process.env.NODE_ENV === 'production') {
    throw new Error('NEXT_PUBLIC_SITE_URL が設定されていません')
  }

  const h = await headers()
  const origin = h.get('origin')
  if (origin) return origin
  const host = h.get('host')
  const protocol = host?.startsWith('localhost') ? 'http' : 'https'
  return `${protocol}://${host}`
}

export async function login(
  prevState: { error: string | undefined } | null,
  formData: FormData
) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'メールアドレスとパスワードを入力してください' }
  }

  const result = await loginUser(email, password)

  if ('error' in result) {
    return { error: result.error }
  }

  redirect('/home')
}

export async function signup(
  prevState: { error: string | undefined } | null,
  formData: FormData
) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string

  if (!email || !password || !name) {
    return { error: 'すべての項目を入力してください' }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return { error: '有効なメールアドレスを入力してください' }
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/
  if (!passwordRegex.test(password)) {
    return {
      error: 'パスワードは大小英数字を含む8文字以上で入力してください',
    }
  }

  const origin = await getOrigin()
  const result = await signupUser(
    email,
    password,
    name,
    `${origin}/auth/callback`
  )

  if ('error' in result) {
    return { error: result.error }
  }

  // メール確認が有効な場合は確認メールが送られる。確認後は /auth/callback に着地する。
  // 確認が無効な場合はセッションが発行され、middleware が /login から /home へ誘導する。
  redirect(
    '/login?message=' +
      encodeURIComponent(
        '確認メールを送信しました。メール内のリンクから登録を完了してください。'
      )
  )
}

export async function logout() {
  const result = await logoutUser()
  if ('error' in result) {
    console.error('Logout error:', result.error)
  }
  redirect('/login')
}

/**
 * パスワードリセットメールの送信をリクエスト
 */
export async function requestPasswordReset(
  prevState: { error?: string; message?: string } | null,
  formData: FormData
) {
  const email = formData.get('email') as string

  if (!email) {
    return { error: 'メールアドレスを入力してください' }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return { error: '有効なメールアドレスを入力してください' }
  }

  const origin = await getOrigin()
  // リセットリンクは /auth/callback に着地し、そこで /reset-password へ遷移する
  const result = await sendPasswordResetEmail(
    email,
    `${origin}/auth/callback?next=/reset-password`
  )

  if ('error' in result) {
    return { error: result.error }
  }

  // メールアドレスの存在有無を漏らさないため、常に同じメッセージを返す
  return {
    message:
      'パスワード再設定用のメールを送信しました。メールをご確認ください。',
  }
}

/**
 * リセットフロー最終ステップ: 新しいパスワードを設定
 */
export async function resetPassword(
  prevState: { error?: string } | null,
  formData: FormData
) {
  const password = formData.get('password') as string
  const passwordConfirm = formData.get('passwordConfirm') as string

  if (!password || !passwordConfirm) {
    return { error: 'パスワードを入力してください' }
  }

  if (password !== passwordConfirm) {
    return { error: 'パスワードが一致しません' }
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/
  if (!passwordRegex.test(password)) {
    return { error: 'パスワードは大小英数字を含む8文字以上で入力してください' }
  }

  const result = await updateUserPassword(password)

  if ('error' in result) {
    return { error: result.error }
  }

  // リセットリンクで確立されたセッションがそのまま有効なので /home へ
  redirect('/home')
}
