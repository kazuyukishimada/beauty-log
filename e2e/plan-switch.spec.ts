import { test, expect } from '@playwright/test'
import { createUser, getPlan, login } from './helpers'

/**
 * プラン切替（課金連携までの開発用トグル）。
 * Stripe 連携後は Webhook でプランが変わることのテストに置き換える。
 */
test('設定画面で有料プランに切り替えると、無制限表示と有料機能が有効になる', async ({ page }) => {
  const user = await createUser('free')
  await login(page, user)

  await page.goto('/settings')
  await expect(page.getByText('無料プラン', { exact: true })).toBeVisible()
  await expect(page.getByTestId('export-locked')).toBeVisible()

  await page.getByRole('button', { name: '有料プランにする' }).click()
  await expect(page.getByText('有料プラン', { exact: true })).toBeVisible()
  await expect.poll(() => getPlan(user.id)).toBe('premium')

  await page.reload()
  await expect(page.getByTestId('export-daily-logs')).toBeVisible()

  await page.getByRole('button', { name: '無料プランにする' }).click()
  await expect.poll(() => getPlan(user.id)).toBe('free')
})
