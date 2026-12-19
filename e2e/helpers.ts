import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { expect, type Page } from '@playwright/test'
import { SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL } from '../playwright.config'

export const PASSWORD = 'E2eTest1234'

export function adminClient(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export interface TestUser {
  id: string
  email: string
}

/** メール確認済みのテストユーザーを作り、指定プランにする */
export async function createUser(plan: 'free' | 'premium' = 'free'): Promise<TestUser> {
  const admin = adminClient()
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { name: 'E2E' },
  })
  if (error || !data.user) throw error ?? new Error('createUser failed')
  if (plan !== 'free') await setPlan(data.user.id, plan)
  return { id: data.user.id, email }
}

export async function setPlan(userId: string, plan: 'free' | 'premium') {
  const { error } = await adminClient().from('profiles').update({ plan }).eq('id', userId)
  if (error) throw error
}

export async function getPlan(userId: string): Promise<string | null> {
  const { data } = await adminClient().from('profiles').select('plan').eq('id', userId).single()
  return data?.plan ?? null
}

/** そのユーザーとしてログインした Supabase クライアント（ブラウザから直接 API を叩く状況の再現） */
export async function userClient(user: TestUser): Promise<SupabaseClient> {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { error } = await client.auth.signInWithPassword({ email: user.email, password: PASSWORD })
  if (error) throw error
  return client
}

export async function seedRows(table: string, userId: string, count: number, row: (i: number) => object) {
  const rows = Array.from({ length: count }, (_, i) => ({ user_id: userId, ...row(i) }))
  const { error } = await adminClient().from(table).insert(rows)
  if (error) throw error
}

export async function login(page: Page, user: TestUser) {
  // 初回オンボーディングモーダルを出さない
  await page.addInitScript(() => localStorage.setItem('beauty_log_onboarding_done', 'true'))
  await page.goto('/login')
  await page.locator('#email').fill(user.email)
  await page.locator('#password').fill(PASSWORD)
  await page.getByRole('button', { name: 'ログイン' }).click()
  await expect(page).toHaveURL(/\/home/)
}
