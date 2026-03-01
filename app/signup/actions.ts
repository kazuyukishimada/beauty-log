'use server'

import { signupUser } from '@/lib/api/auth'
import { redirect } from 'next/navigation'

export async function signup(
  prevState: { error: string } | null,
  formData: FormData
) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string

  // バリデーション
  if (!email || !password || !name) {
    return { error: 'すべての項目を入力してください' }
  }

  // メール形式チェック
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return { error: '有効なメールアドレスを入力してください' }
  }

  // パスワードバリデーション: 大小英数字8文字以上
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/
  if (!passwordRegex.test(password)) {
    return {
      error: 'パスワードは大小英数字を含む8文字以上で入力してください',
    }
  }

  const result = await signupUser(email, password, name)

  if ('error' in result) {
    return { error: result.error }
  }

  redirect('/')
}
