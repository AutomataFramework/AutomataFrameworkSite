import { expect } from '@playwright/test'
import { SIZES, test, watchForTrouble } from './page.ts'

const asked = '?features=showcase,studio-logos'

test('Showcase and the studio logos show only when the address asks for them', async ({ page }) => {
  const trouble = watchForTrouble(page)
  for (const size of SIZES) {
    await page.setViewportSize(size)
    for (const [address, shown] of [
      ['/', false],
      [`/${asked}`, true],
    ] as const) {
      await page.goto(address)
      const phone = await page.locator('.menu').isVisible()
      if (phone) await page.locator('.menu > summary').click()
      const links = page.locator(phone ? '.drawer nav a' : '.nav a')
      await expect(links.filter({ hasText: 'Showcase' })).toBeVisible({ visible: shown })
      await expect(page.locator('footer a[href="/showcase/"]')).toBeVisible({ visible: shown })
      await expect(page.locator('.logos-band')).toBeVisible({ visible: shown })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
    }
  }
  expect(trouble()).toEqual([])
})

test('the logo strip can be paused, and the placeholder games filter but cannot be played or sent', async ({
  page,
}) => {
  await page.goto(`/showcase/${asked}`)
  await expect(page.getByText('Showcase preview · hidden until populated')).toBeVisible()
  const pause = page.getByRole('button', { name: 'Pause the scrolling logos' })
  await pause.click()
  await expect(pause).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.logos-track')).toHaveCSS('animation-play-state', 'paused')
  await expect(page.locator('.card:visible')).toHaveCount(6)
  await page.getByRole('radio', { name: 'Multiplayer 1' }).check({ force: true })
  await expect(page.locator('.card:visible')).toHaveCount(1)
  await expect(page.locator('main').getByRole('link', { name: /play/i })).toHaveCount(0)
  await expect(page.getByLabel('A link to your game')).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Not open yet' })).toBeDisabled()
})
