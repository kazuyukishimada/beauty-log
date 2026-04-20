'use server'

import { loginUser, signupUser, logoutUser } from '@/lib/repositories/auth'
import { redirect } from 'next/navigation'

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

  const result = await signupUser(email, password, name)

  if ('error' in result) {
    return { error: result.error }
  }

  redirect('/')
}

export async function logout() {
  const result = await logoutUser()
  if ('error' in result) {
    console.error('Logout error:', result.error)
  }
  redirect('/login')
}
