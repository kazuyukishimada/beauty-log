import { test, expect } from '@playwright/test'
import { adminClient, createUser, login } from './helpers'

/** 相関分析とエクスポート（有料プラン限定） */

test.describe('相関分析', () => {
  test('無料プランではロック表示になる', async ({ page }) => {
    const user = await createUser('free')
    await login(page, user)
    await page.goto('/report')
    await expect(page.getByTestId('correlation-locked')).toBeVisible()
    await expect(page.getByTestId('correlation-row')).toHaveCount(0)
  })

  test('有料プランでは使用日・未使用日のスコアが比較される', async ({ page }) => {
    const user = await createUser('premium')
    const admin = adminClient()

    const { data: product } = await admin
      .from('cosmetic_products')
      .insert({ user_id: user.id, name: '比較用化粧水', category: 'skincare' })
      .select('id')
      .single()

    // 使用日4日（肌8）、未使用日4日（肌5）
    const logs = Array.from({ length: 8 }, (_, i) => ({
      user_id: user.id,
      log_date: `2026-11-${String(i + 1).padStart(2, '0')}`,
      face_condition_score: i < 4 ? 8 : 5,
      hair_condition_score: 6,
    }))
    const { data: inserted } = await admin.from('daily_logs').insert(logs).select('id, log_date').order('log_date')
    await admin.from('daily_log_products').insert(
      inserted!.slice(0, 4).map((l) => ({
        daily_log_id: l.id,
        user_id: user.id,
        product_id: product!.id,
        used_for: 'face',
      }))
    )

    await login(page, user)
    await page.goto('/report')
    const row = page.getByTestId('correlation-row').filter({ hasText: '比較用化粧水' })
    await expect(row).toBeVisible()
    await expect(row).toContainText('使用 4日 / 未使用 4日')
    await expect(row).toContainText('8.0 / 5.0')
    await expect(row).toContainText('+3.0')
  })
})

test.describe('CSVエクスポート', () => {
  test('未ログインは401', async ({ request }) => {
    const res = await request.get('/api/export?type=daily-logs', { maxRedirects: 0 })
    expect(res.status()).toBe(401)
  })

  test('無料プランは403で中身を返さない', async ({ page }) => {
    const user = await createUser('free')
    await login(page, user)
    const res = await page.request.get('/api/export?type=expenses')
    expect(res.status()).toBe(403)
    expect(await res.text()).not.toContain('日付')
  })

  test('種類の指定が不正なら400', async ({ page }) => {
    const user = await createUser('premium')
    await login(page, user)
    const res = await page.request.get('/api/export?type=users')
    expect(res.status()).toBe(400)
  })

  test('有料プランは自分のデータだけをCSVで取得できる', async ({ page }) => {
    const user = await createUser('premium')
    const other = await createUser('premium')
    const admin = adminClient()
    await admin.from('beauty_expenses').insert([
      { user_id: user.id, expense_date: '2026-12-01', category: 'スキンケア', amount: 3200, memo: '=SUM(A1)' },
      { user_id: other.id, expense_date: '2026-12-02', category: 'メイク', amount: 9999, memo: '他人のデータ' },
    ])

    await login(page, user)
    const res = await page.request.get('/api/export?type=expenses')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('text/csv')
    const body = await res.text()
    expect(body.charCodeAt(0)).toBe(0xfeff)
    expect(body).toContain('2026-12-01,スキンケア,3200')
    // CSV インジェクション対策
    expect(body).toContain("'=SUM(A1)")
    expect(body).not.toContain('他人のデータ')
  })
})
