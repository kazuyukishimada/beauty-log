'use server'

import { loginUser } from '@/lib/api/auth'
import { redirect } from 'next/navigation'

export async function login(
  prevState: { error: string } | null,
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