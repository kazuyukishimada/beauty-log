import { test, expect } from '@playwright/test'
import { createUser, login } from './helpers'

test('デイリーログに天気・気温・湿度の入力欄が表示されない', async ({ page }) => {
  const user = await createUser('free')
  await login(page, user)
  await page.goto('/home')
  await expect(page.getByText('環境（天気・気温・湿度）')).toHaveCount(0)
})
