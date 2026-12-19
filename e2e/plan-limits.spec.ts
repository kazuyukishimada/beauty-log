import { test, expect } from '@playwright/test'
import { createUser, login, seedRows } from './helpers'

/**
 * 無料プランの件数上限（化粧品30件・サロン5件・リマインダー3件）と、
 * 有料プランで上限が外れることを画面操作で確認する。
 */

test.describe('化粧品の件数上限', () => {
  test('無料プランは31件目を追加できない', async ({ page }) => {
    const user = await createUser('free')
    await seedRows('cosmetic_products', user.id, 30, (i) => ({ name: `既存コスメ${i + 1}`, category: 'skincare' }))
    await login(page, user)

    await page.goto('/cosmetics')
    await page.getByRole('button', { name: '追加' }).first().click()
    await page.locator('#productName').fill('31件目のコスメ')
    await page.locator('form').getByRole('button', { name: '追加' }).click()

    await expect(page.locator('form').getByText('無料プランでは化粧品は30件までです')).toBeVisible()
  })

  test('無料プランは30件目までは追加できる', async ({ page }) => {
    const user = await createUser('free')
    await seedRows('cosmetic_products', user.id, 29, (i) => ({ name: `既存コスメ${i + 1}`, category: 'skincare' }))
    await login(page, user)

    await page.goto('/cosmetics')
    await page.getByRole('button', { name: '追加' }).first().click()
    await page.locator('#productName').fill('30件目のコスメ')
    await page.locator('form').getByRole('button', { name: '追加' }).click()

    await expect(page.getByText('30件目のコスメ')).toBeVisible()
  })

  test('有料プランは上限を超えて追加できる', async ({ page }) => {
    const user = await createUser('premium')
    await seedRows('cosmetic_products', user.id, 30, (i) => ({ name: `既存コスメ${i + 1}`, category: 'skincare' }))
    await login(page, user)

    await page.goto('/cosmetics')
    await page.getByRole('button', { name: '追加' }).first().click()
    await page.locator('#productName').fill('有料プランのコスメ')
    await page.locator('form').getByRole('button', { name: '追加' }).click()

    await expect(page.getByText('有料プランのコスメ')).toBeVisible()
  })
})

test.describe('サロンとリマインダーの件数上限', () => {
  test('無料プランはサロン6件目を追加できない', async ({ page }) => {
    const user = await createUser('free')
    await seedRows('salons', user.id, 5, (i) => ({ name: `既存サロン${i + 1}`, category: 'エステ' }))
    await login(page, user)

    await page.goto('/beauty-treatments')
    await page
      .getByText('サロン情報管理', { exact: true })
      .locator('..')
      .getByRole('button', { name: '追加' })
      .click()
    await page.locator('#salonName').fill('6件目のサロン')
    await page.locator('form').getByRole('button', { name: '追加' }).click()

    await expect(page.getByText('無料プランではサロンは5件までです')).toBeVisible()
  })

  test('無料プランはリマインダー4件目を追加できない', async ({ page }) => {
    const user = await createUser('free')
    await seedRows('treatment_reminders', user.id, 3, (i) => ({
      title: `既存リマインダー${i + 1}`,
      category: 'エステ',
      reservation_date: '2030-01-0' + (i + 1),
    }))
    await login(page, user)

    await page.goto('/beauty-treatments')
    await page
      .getByText('次回予約リマインダー', { exact: true })
      .locator('../..')
      .getByRole('button', { name: '追加' })
      .click()
    await page.locator('#reminderTitle').fill('4件目の予定')
    await page.locator('#reminderDate').fill('2030-02-01')
    await page.locator('form').getByRole('button', { name: '追加' }).click()

    await expect(page.getByText('無料プランではリマインダーは3件までです')).toBeVisible()
  })
})
