import { expect } from '@playwright/test'
import { ROUTES } from '../../src/site/routes.ts'
import { contrast } from '../fixtures/contrast.ts'
import { colours, MORE_SIZES, SIZES, test, watchForTrouble } from './page.ts'

test('Start free opens Get Started from the bar, the hero, the closing and a demo', async ({ page }) => {
  for (const [path, part] of [
    ['/', 'header'],
    ['/', '.hero'],
    ['/', '.close-cta'],
    ['/agents/', '.page-head'],
    ['/examples/move-with-anything/', 'main .band'],
  ] as const) {
    await page.goto(path)
    await page.locator(part).getByRole('link', { name: 'Start free' }).first().click()
    await expect(page, part).toHaveURL(/\/docs\/$/)
    await expect(page.locator('header .nav [aria-current]')).toHaveText('Get Started')
  }
})
test('the phone menu opens every page, marks the current one and closes', async ({ page }) => {
  await page.setViewportSize(SIZES[0])
  await page.goto('/examples/open-a-window/')
  const summary = page.locator('.menu summary')
  const drawer = page.locator('.drawer')
  await expect(drawer).toBeHidden()
  await summary.click()
  await expect(drawer.locator('nav a:visible')).toHaveText([
    'Play Demos',
    'How AI Uses It',
    'Studio',
    'Get Started',
    "How it's built",
  ])
  await expect(drawer.locator('[aria-current]')).toHaveText('Play Demos')
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(summary).toBeFocused()
  await summary.click()
  await drawer.getByRole('link', { name: 'Studio' }).click()
  await expect(page).toHaveURL(/\/studio\/$/)
  await expect(drawer).toBeHidden()
})
for (const size of [...SIZES, ...MORE_SIZES])
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })
    test('every route has shared navigation, no signup, readable text and full targets', async ({ page }) => {
      test.setTimeout(120000)
      const trouble = watchForTrouble(page, /404/)
      for (const route of ROUTES) {
        await page.goto(route.path === '/404.html' ? '/missing' : route.path)
        await expect(page.locator('header .brand')).toBeVisible()
        await expect(page.locator('footer a[href="/privacy/"]')).toBeVisible()
        await expect(page.locator('input[type=email]:enabled,form[action="/api/waitlist"]')).toHaveCount(0)
        const states = ['page']
        if (route.path === '/docs/') {
          states.push('search')
          if (await page.locator('.menu').isVisible()) states.push('menu', 'guides')
        }
        const opens: Record<string, string> = { menu: '.menu > summary', guides: '.docs-bar > summary' }
        for (const state of states) {
          if (state === 'search') await page.keyboard.press('/')
          else if (state !== 'page') await page.locator(opens[state] ?? '').click()
          const audit = await page.evaluate(async () => {
            await document.fonts.ready
            const small: string[] = [],
              past: string[] = [],
              tones = new Set<string>()
            for (const node of document.querySelectorAll<HTMLElement>('body *')) {
              const rect = node.getBoundingClientRect()
              const tone = node.matches('main :is(h1,h2,h3)')
                ? node.closest('.dim')
                  ? '--muted'
                  : '--ink'
                : node.matches('.lede,.sub')
                  ? '--muted'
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
              // Chromium gives the parts of a closed menu a place, though nobody can see or press them.
              if (!rect.width || !rect.height || !node.checkVisibility() || node.closest('svg,script'))
                continue
              if (node.matches('a,button,summary,label') && Math.min(rect.width, rect.height) < 43.99)
                small.push(node.outerHTML.slice(0, 80))
              const scroller = node.parentElement?.closest('.panel.scroll,.pills,.packages,.win-bar,pre')
              if (
                !node.closest('.examples nav,.online-windows,.logos') &&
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
          expect([audit.small, audit.past, audit.overflow], `${route.path} ${state}`).toEqual([[], [], 0])
          for (const tone of audit.tones) {
            const [words = '', ground = ''] = tone.split('|')
            expect(contrast(words, ground), tone).toBeGreaterThanOrEqual(4.5)
          }
          if (state !== 'page') await page.keyboard.press('Escape')
        }
      }
      expect(trouble()).toEqual([])
    })
  })
test('a page under another marks its part of the site in the bar and the phone menu', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size)
    for (const [path, part] of [
      ['/proof/', '/architecture/'],
      ['/api/', '/docs/'],
      ['/start/', '/docs/'],
      ['/studio/', '/studio/'],
    ] as const) {
      await page.goto(path)
      const phone = await page.locator('.menu').isVisible()
      if (phone) await page.locator('.menu summary').click()
      const current = page.locator(phone ? '.drawer nav [aria-current]' : '.nav [aria-current]')
      await expect(current).toHaveCount(1)
      await expect(current).toHaveAttribute('href', part)
      await expect(current).toHaveAttribute('aria-current', path === part ? 'page' : 'true')
      const seen = await colours(page, phone ? '.drawer nav [aria-current]' : '.nav [aria-current]')
      expect(contrast(seen.words, seen.ground)).toBeGreaterThanOrEqual(4.5)
    }
  }
})
