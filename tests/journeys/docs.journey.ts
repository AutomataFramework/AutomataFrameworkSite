import { expect } from '@playwright/test'
import { SIZES, test } from './page.ts'

test('Only written guides open and Overview links to its sections', async ({ page, browserName }) => {
  const nextLink = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  const groups = ['Start', 'Coming from', 'How it works', 'Agents', 'Project']
  await page.goto('/docs/')
  await expect(page.locator('.hub h2')).toHaveText(groups)
  await expect(page.locator('.hub section').nth(2).locator('strong')).toHaveText([
    'Determinism & Replay',
    'Mobile & Accessibility Shell',
  ])
  const titles = await page.locator('.hub .card strong').allTextContents()
  await expect(page.locator('.card[aria-disabled=true]')).toHaveCount(10)
  await page.locator('.hub a').first().focus()
  await page.keyboard.press(nextLink)
  await page.keyboard.press(nextLink)
  await expect(page.locator('footer .wordmark')).toBeFocused()
  await page.getByText('Overview', { exact: true }).click()
  for (const list of ['.wide-only', '.fold nav']) {
    await expect(page.locator(`${list} .label`)).toHaveText(groups)
    await expect(page.locator(`${list} :is(a,[aria-disabled])`)).toHaveText(
      titles.map((title, index) => (index < 2 ? title : `${title}Soon`)),
    )
  }
  await page.locator('.toc a').last().click()
  await expect(page).toHaveURL(/#stands$/)
  await page.setViewportSize(SIZES[0])
  await page.locator('.side summary').click()
  await expect(page.locator('.fold [aria-current]')).toHaveText('Overview')
  await page.locator('.side summary').click()
  const panel = page.locator('.code')
  await expect(panel).toHaveClass(/more-right/)
  await panel.evaluate((node) => {
    node.scrollLeft = node.scrollWidth
  })
  await expect(panel).not.toHaveClass(/more-right/)
})
