import { expect } from '@playwright/test'
import { SIZES, test } from './page.ts'

test('Only written guides open and Overview links to its sections', async ({ page, browserName }) => {
  const nextLink = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.goto('/docs/')
  await expect(page.locator('.card[aria-disabled=true]')).toHaveCount(10)
  await page.locator('.hub a').first().focus()
  await page.keyboard.press(nextLink)
  await page.keyboard.press(nextLink)
  await expect(page.locator('footer .wordmark')).toBeFocused()
  await page.getByText('Overview', { exact: true }).click()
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
