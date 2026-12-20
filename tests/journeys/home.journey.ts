import { expect } from '@playwright/test'
import { EXAMPLES } from '../../src/examples/list.ts'
import snapshot from '../../src/facts/facts.json' with { type: 'json' }
import { contrast } from '../fixtures/contrast.ts'
import { colours, SIZES, test, watchForTrouble } from './page.ts'

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('the home page shows the claim and sections in order', async ({ page }) => {
      const trouble = watchForTrouble(page)
      const response = await page.goto('/')
      expect(response?.status()).toBe(200)
      await expect(page).toHaveTitle('Automata Framework')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Finish the game your agent started.')
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.locator('header .wordmark')).toHaveAttribute('href', '/')
      expect(
        await page.locator('main > *').evaluateAll((parts) => parts.map((part) => part.id || part.className)),
      ).toEqual(['intro', 'band', 'files', 'built-in', 'checks', 'today', 'closing'])
      // Both fonts arrived: the safety header lets the site's own font files through.
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.fonts.check('500 48px "Fraunces Variable"'))).toBe(true)
      expect(await page.evaluate(() => document.fonts.check('400 18px "Onest Variable"'))).toBe(true)

      // Nothing is wider than the screen.
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)

      // Every piece of words is easy to read on the ground (WCAG AA, 4.5 to 1).
      for (const selector of ['h1', 'main p', '.wordmark', 'footer a']) {
        const { words, ground } = await colours(page, selector)
        expect(contrast(words, ground), selector).toBeGreaterThanOrEqual(4.5)
      }
      expect(trouble()).toEqual([])
    })

    test('the numbers come from the facts', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('dt')).toHaveText([
        `${EXAMPLES.length} examples`,
        `${snapshot.languages.length} languages`,
        `${snapshot.frameworkEngines.length + 1} places`,
        'MIT',
      ])
    })
    test('the keyboard reaches every link and control, with a ring you can see', async ({
      page,
      browserName,
    }) => {
      await page.goto('/')
      if (browserName === 'webkit') {
        for (const target of await page.locator('a:visible,summary:visible,.code:visible').all()) {
          await target.focus()
          await expect(target).toHaveCSS('outline-style', 'solid')
        }
        return
      }
      const stopsAfterTheRows = await page.locator('a,summary,input,.code,iframe').count()
      const licences = page.getByRole('link', { name: 'Font licences' })
      for (
        let stop = 0;
        stop < EXAMPLES.length + stopsAfterTheRows &&
        !(await licences.evaluate((link) => link === document.activeElement));
        stop++
      ) {
        await page.keyboard.press('Tab')
        const { ring, what } = await page.evaluate(() => {
          const focused = document.activeElement as HTMLElement
          // Focus inside the running example is the example's own, drawn by its page (checked in its repo).
          if (focused.tagName === 'IFRAME') return { ring: 'solid', what: 'the running example' }
          const ringed = focused instanceof HTMLInputElement ? (focused.labels?.[0] ?? focused) : focused
          return { ring: getComputedStyle(ringed).outlineStyle, what: ringed.outerHTML.slice(0, 80) }
        })
        expect(ring, what).toBe('solid')
      }
      await expect(licences).toBeFocused()
    })

    test('the font licences link opens the licence notices', async ({ page }) => {
      await page.goto('/')
      const link = page.getByRole('link', { name: 'Font licences' })
      expect(Math.round((await link.boundingBox())?.height ?? 0)).toBeGreaterThanOrEqual(44)
      await link.click()
      await expect(page).toHaveURL(/\/licences\.txt$/)
      await expect(page.getByText('Copyright 2020 The Fraunces Project Authors')).toBeVisible()
    })
  })
}
