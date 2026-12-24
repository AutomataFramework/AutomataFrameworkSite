import { expect } from '@playwright/test'
import { written } from '../../src/site/docs/guides.ts'
import { SIZES, test } from './page.ts'

const [phone, , computer] = SIZES
const planned = ['From Unity', 'From Godot', 'From Unreal', 'From GameMaker', 'From Web']

test('Get Started offers one prompt or three package managers, and every written guide', async ({ page }) => {
  await page.goto('/docs/')
  await expect(page.locator('h1')).toHaveText('Make your first game.')
  const ways = page.getByRole('group', { name: 'Ways to make a game' })
  await expect(ways.locator('pre:visible')).toContainText('install it, read AGENTS.md')
  for (const [name, command] of [
    ['npm', 'npm create automata@preview my-game -- --2d'],
    ['pnpm', 'pnpm create automata@preview my-game --2d'],
    ['bun', 'bun create automata@preview my-game --2d'],
  ] as const) {
    await ways.getByText(name, { exact: true }).click()
    await expect(ways.locator('pre:visible')).toHaveCount(1)
    await expect(ways.locator('pre:visible')).toContainText(`$ ${command}`)
  }
  const list = page.locator('.docs > .docs-nav')
  await expect(list.locator('[aria-current="page"]')).toHaveText('Make your first game')
  for (const guide of written)
    await expect(list.locator(`a[href="/docs/${guide.slug}/"]`)).toHaveText(guide.title)
  // Plans are words, not links, and the keyboard passes over them.
  await list.getByText('Coming from another engine', { exact: true }).click()
  for (const title of planned) {
    await expect(list.getByText(title)).toBeVisible()
    await expect(list.getByRole('link', { name: title })).toHaveCount(0)
  }
  await list.getByText("How it's built", { exact: true }).click()
  await list.getByRole('link', { name: 'Overview', exact: true }).click()
  await expect(page).toHaveURL(/\/architecture\/$/)
})

test('Copy follows the selected setup tab and omits shell prompts', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  else
    await page.addInitScript(() => {
      let text = ''
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (value: string) => {
            text = value
          },
          readText: async () => text,
        },
      })
    })
  await page.goto('/docs/')
  const ways = page.getByRole('group', { name: 'Ways to make a game' })
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(() => document.fonts.ready)
    expect(await ways.locator('.win-bar').evaluate((bar) => bar.scrollWidth - bar.clientWidth)).toBe(0)
    for (const name of ['npm', 'pnpm', 'bun', 'Claude / ChatGPT / Gemini']) {
      const tab = ways.getByText(name, { exact: true })
      await tab.click()
      const visible = await ways.locator('pre:visible').innerText()
      const copy = ways.getByRole('button')
      await expect(copy).toHaveAccessibleName(
        name === 'Claude / ChatGPT / Gemini' ? 'Copy the prompt' : `Copy ${name} commands`,
      )
      await copy.click()
      await expect(copy).toHaveText('Copied')
      const copied = await page.evaluate(() => navigator.clipboard.readText())
      expect(copied.replaceAll('\r\n', '\n')).toBe(visible.replace(/^\$ /gm, ''))
    }
  }
})

test('Each guide links to its sections and the next page and fades wide code on phones', async ({ page }) => {
  await page.goto('/docs/overview/')
  for (const [index, guide] of written.entries()) {
    await page.setViewportSize(computer)
    await expect(page.locator('h1')).toHaveText(guide.title)
    await expect(page.locator('.docs > .docs-nav [aria-current="page"]')).toHaveText(guide.title)
    const ids = await page.locator('.doc h2').evaluateAll((headings) => headings.map((node) => `#${node.id}`))
    expect(ids.length).toBeGreaterThan(0)
    expect(
      await page.locator('.toc ol a').evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual(ids)
    await page.setViewportSize(phone)
    await page.locator('.docs-bar > summary').click()
    await expect(page.locator('.docs-bar [aria-current="page"]')).toHaveText(guide.title)
    await page.keyboard.press('Escape')
    await expect(page.locator('.docs-bar .docs-nav')).toBeHidden()
    await page.evaluate(() => document.fonts.ready)
    for (const panel of await page.locator('.doc .code').all()) {
      await expect(panel).toHaveAttribute('tabindex', '0')
      const overflows = await panel.evaluate((node) => node.scrollWidth > node.clientWidth + 1)
      await expect(panel).toHaveClass(overflows ? /more-right/ : /^code$/)
      await panel.evaluate((node) => {
        node.scrollLeft = node.scrollWidth
      })
      await expect(panel).not.toHaveClass(/more-right/)
    }
    const next = written[index + 1]
    await page.locator('nav.next a').click()
    await expect(page).toHaveURL(new RegExp(next ? `/docs/${next.slug}/$` : '/start/$'))
  }
})

test('the list beside a guide marks the part being read and jumps below the bar', async ({ page }) => {
  await page.setViewportSize(computer)
  await page.goto('/docs/')
  const parts = page.locator('.toc ol a')
  await expect(parts.first()).toHaveAttribute('aria-current', 'true')
  await parts.nth(1).click()
  await expect(page).toHaveURL(/#play$/)
  await expect(page.locator('#play')).toBeFocused()
  await expect(parts.nth(1)).toHaveAttribute('aria-current', 'true')
  await expect(page.locator('.toc [aria-current]')).toHaveCount(1)
  const bar = await page.locator('header').boundingBox()
  await expect
    .poll(async () => (await page.locator('#play').boundingBox())?.y ?? 0)
    .toBeGreaterThanOrEqual((bar?.height ?? 0) - 1)
})

test('Short desktop screens show the full current guide and separate paragraphs', async ({ page }) => {
  for (const height of [720, 800]) {
    await page.setViewportSize({ width: 1280, height })
    for (const slug of ['capabilities-and-mit-license', 'faq']) {
      await page.goto(`/docs/${slug}/`)
      const side = page.locator('.docs > .docs-nav')
      await expect(side.locator('[aria-current="page"]')).toBeInViewport({ ratio: 1 })
      const visible = await side.evaluate((nav) => {
        const box = nav.querySelector('[aria-current="page"]')?.getBoundingClientRect()
        const bounds = nav.getBoundingClientRect()
        return box && box.top >= bounds.top && box.bottom <= bounds.bottom
      })
      expect(visible).toBe(true)
      const gap = await page
        .locator('.words + .words')
        .first()
        .evaluate((second) => {
          const first = second.previousElementSibling?.getBoundingClientRect()
          return second.getBoundingClientRect().top - (first?.bottom ?? 0)
        })
      expect(gap).toBeGreaterThanOrEqual(12)
    }
  }
})
