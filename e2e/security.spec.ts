import { test, expect } from '@playwright/test'
import { adminClient, createUser, getPlan, userClient } from './helpers'
import { CRON_SECRET } from '../playwright.config'

/**
 * ブラウザから Supabase を直接呼ばれても、プランや他人のデータを触れないことを確認する。
 */

test('自分の plan を premium に書き換えられない', async () => {
  const user = await createUser('free')
  const client = await userClient(user)
  const { error } = await client.from('profiles').update({ plan: 'premium' }).eq('id', user.id)
  expect(error).not.toBeNull()
  expect(await getPlan(user.id)).toBe('free')
})

test('profiles 行を premium / admin で作り直せない', async () => {
  const user = await createUser('free')
  // 行が無い状態を再現
  await adminClient().from('profiles').delete().eq('id', user.id)
  const client = await userClient(user)

  // plan / role を指定しても、トリガーで無料・一般ロールに戻される
  const { error } = await client.from('profiles').insert({ id: user.id, plan: 'premium', role: 'admin' })
  expect(error).toBeNull()
  const { data } = await adminClient().from('profiles').select('plan, role').eq('id', user.id).single()
  expect(data).toEqual({ plan: 'free', role: 'user' })
})

test('他人の記録は読めない', async () => {
  const owner = await createUser('free')
  const attacker = await createUser('free')
  await adminClient()
    .from('beauty_expenses')
    .insert({ user_id: owner.id, expense_date: '2026-12-01', category: 'メイク', amount: 1000 })

  const client = await userClient(attacker)
  const { data } = await client.from('beauty_expenses').select('*').eq('user_id', owner.id)
  expect(data).toEqual([])
})

test('リマインダー送信の Cron は秘密の値なしでは動かない', async ({ request }) => {
  const res = await request.get('/api/cron/reminders')
  expect(res.status()).toBe(401)
  const wrong = await request.get('/api/cron/reminders', { headers: { Authorization: 'Bearer wrong' } })
  expect(wrong.status()).toBe(401)
})

test('正しい秘密の値なら Cron は動く（メール未設定時は送信をスキップ）', async ({ request }) => {
  const res = await request.get('/api/cron/reminders', {
    headers: { Authorization: `Bearer ${CRON_SECRET}` },
  })
  expect(res.status()).toBe(200)
  expect(await res.json()).toEqual({ skipped: true, reason: 'email not configured' })
})
