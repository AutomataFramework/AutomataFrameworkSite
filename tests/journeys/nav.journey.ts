import { expect } from '@playwright/test'
import { ROUTES } from '../../src/site/routes.ts'
import { contrast } from '../fixtures/contrast.ts'
import { SIZES, test, watchForTrouble } from './page.ts'

test('Start opens from the bar, intro, closing and example', async ({ page }) => {
  for (const selector of ['header .btn', '.intro .heads .btn', '.closing .btn', '.example-page .more a']) {
    await page.goto(selector.startsWith('.example') ? '/examples/move-with-anything/' : '/')
    await page.locator(selector).first().click()
    await expect(page).toHaveURL(/\/start\/$/)
    await expect(page.locator('header .btn')).toHaveAttribute('aria-current', 'page')
  }
})
test('the phone menu opens Start and Examples and marks the current page', async ({ page }) => {
  await page.setViewportSize(SIZES[0])
  await page.goto('/examples/open-a-window/')
  await page.locator('summary').click()
  await expect(page.locator('.menu [aria-current]')).toHaveText('Examples')
  await page.locator('.menu a').first().click()
  await page.locator('summary').click()
  await page.locator('.menu a[href="/#examples"]').click()
  await expect(page).toHaveURL(/\/#examples$/)
})
test('every route has shared navigation, no signup, readable text and full targets', async ({ page }) => {
  test.setTimeout(120000)
  const trouble = watchForTrouble(page, /404/)
  for (const route of ROUTES) {
    await page.goto(route.path === '/404.html' ? '/missing' : route.path)
    await expect(page.locator('header .wordmark')).toBeVisible()
    await expect(page.locator('footer a[href="/privacy/"]')).toBeVisible()
    await expect(
      page.locator('input[type=email],a[href*="waitlist"],form[action="/api/waitlist"]'),
    ).toHaveCount(0)
    for (const size of [...SIZES, { width: 640, height: 360 }]) {
      await page.setViewportSize(size)
      const states =
        route.path === '/docs/' ? ['page', 'search', ...(size.width < 720 ? ['menu'] : [])] : ['page']
      for (const state of states) {
        if (state === 'search') await page.locator('.search-open').click()
        if (state === 'menu') await page.locator('.menu summary').click()
        const audit = await page.evaluate(async () => {
          await document.fonts.ready
          const small: string[] = [],
            past: string[] = [],
            tones = new Set<string>()
          for (const node of document.querySelectorAll<HTMLElement>('body *')) {
            const rect = node.getBoundingClientRect()
            const tone = node.matches('h1,h2,h3')
              ? '--words'
              : node.matches('.lede,.sub,.prose p:not(.kicker)')
                ? '--quiet'
                : null
            if (tone) {
              const style = getComputedStyle(node)
              const expected = style.getPropertyValue(tone).trim()
              const rgb = expected
                .match(/[a-f0-9]{2}/gi)
                ?.map((pair) => Number.parseInt(pair, 16))
                .join(', ')
              if (style.color !== `rgb(${rgb})`)
                throw Error(`${node.outerHTML.slice(0, 80)} should use ${tone} but uses ${style.color}`)
            }
            if (!rect.width || !rect.height || node.closest('svg,script')) continue
            if (node.matches('a,button,summary,label') && Math.min(rect.width, rect.height) < 43.99)
              small.push(node.outerHTML.slice(0, 80))
            const scroller = node.parentElement?.closest('.panel.scroll,.chips')
            if (
              !node.closest('.examples nav,.code,.online-windows') &&
              !(scroller && getComputedStyle(scroller).overflowX === 'auto') &&
              (rect.right > innerWidth + 1 || rect.left < -1)
            )
              past.push(node.outerHTML.slice(0, 80))
            if (![...node.childNodes].some((child) => child.nodeType === 3 && child.textContent?.trim()))
              continue
            let ground = 'rgba(0, 0, 0, 0)'
            for (
              let parent: HTMLElement | null = node;
              parent && ground === 'rgba(0, 0, 0, 0)';
              parent = parent.parentElement
            )
              ground = getComputedStyle(parent).backgroundColor
            tones.add(`${getComputedStyle(node).color}|${ground}`)
          }
          return {
            small,
            past,
            tones: [...tones],
            overflow: document.documentElement.scrollWidth - innerWidth,
          }
        })
        expect([audit.small, audit.past, audit.overflow], route.path + size.width + state).toEqual([
          [],
          [],
          0,
        ])
        for (const tone of audit.tones) {
          const [words = '', ground = ''] = tone.split('|')
          expect(contrast(words, ground), tone).toBeGreaterThanOrEqual(4.5)
        }
        if (state === 'search') await page.keyboard.press('Escape')
        if (state === 'menu') await page.locator('.menu summary').click()
      }
    }
  }
  expect(trouble()).toEqual([])
})
test('Proof and API mark only the current destination in the bar and phone menu', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size)
    for (const path of ['/proof/', '/api/', '/start/']) {
      await page.goto(path)
      const phone = await page.locator('.menu').isVisible()
      if (phone) await page.locator('.menu summary').click()
      await expect(page.locator('header nav:visible a[href="/proof/"]')).toBeVisible()
      const current = page.locator(
        phone ? '.menu [aria-current="page"]' : 'header [aria-current="page"]:visible',
      )
      await expect(current).toHaveAttribute('href', path)
      if (phone) {
        await expect(current).not.toHaveCSS('box-shadow', 'none')
        const tones = await current.evaluate(
          (link) =>
            [
              getComputedStyle(link).color,
              getComputedStyle(link.closest('nav') ?? link).backgroundColor,
            ] as const,
        )
        expect(contrast(...tones)).toBeGreaterThanOrEqual(4.5)
      }
    }
  }
})
