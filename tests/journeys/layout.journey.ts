import { expect } from '@playwright/test'
import { test } from './page.ts'

test('phone tabs stay in view and the selected look sits inside its track', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/', '/agents/']) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    if (path === '/') await expect(page.locator('.seg')).toHaveCSS('padding', '3px')
    const tabs = page.locator('.tab-root .win-bar')
    expect(await tabs.evaluate((bar) => bar.scrollWidth - bar.clientWidth), path).toBe(0)
  }
})

test('wide listings keep their columns and signal more text to the right', async ({ page }) => {
  for (const [path, width] of [
    ['/agents/', 390],
    ['/docs/overview/', 390],
    ['/docs/overview/', 768],
  ] as const) {
    await page.setViewportSize({ width, height: 1024 })
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const listing = page.locator('[data-lang="listing"]')
    await expect(listing).toHaveCSS('white-space', 'pre')
    await expect(listing).toHaveClass(/more-right/)
  }
})

test('the quick start fades a clipped edit after the fonts load', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/start/')
  await page.evaluate(() => document.fonts.ready)
  const edit = page.locator('#ask .code')
  await expect(edit).toHaveClass(/more-right/)
  await edit.evaluate((node) => {
    node.scrollLeft = node.scrollWidth
  })
  await expect(edit).not.toHaveClass(/more-right/)
})

test('tablet gallery actions share one row on every card', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/examples/')
  await page.evaluate(() => document.fonts.ready)
  const actions = page.locator('.card-actions')
  await expect(actions.first()).toBeVisible()
  for (const row of await actions.all()) {
    const tops = await row.evaluate((node) =>
      Array.from(node.children, (action) => action.getBoundingClientRect().top),
    )
    expect(new Set(tops).size).toBe(1)
  }
})
