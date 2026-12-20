import { expect } from '@playwright/test'
import { written } from '../../src/site/docs/guides.ts'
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
  await expect(page.locator('.card[aria-disabled=true]')).toHaveCount(5)
  await page.locator('.hub a').first().focus()
  await page.keyboard.press(nextLink)
  await page.keyboard.press(nextLink)
  for (const link of await page.locator('.hub section:nth-of-type(n+3) a').all()) {
    await expect(link).toBeFocused()
    await page.keyboard.press(nextLink)
  }
  for (const guide of written)
    await expect(page.locator(`.hub a[href="/docs/${guide.slug}/"] strong`)).toHaveText(guide.title)
  await expect(page.locator('.hub [aria-disabled] strong')).toHaveText([
    'From Unity',
    'From Godot',
    'From Unreal',
    'From GameMaker',
    'From Web',
  ])
  await expect(page.locator('.hub [aria-disabled]:is(a,button,[tabindex])')).toHaveCount(0)
  await expect(page.locator('footer .wordmark')).toBeFocused()
  await page.getByText('Overview', { exact: true }).click()
  for (const list of ['.wide-only', '.fold nav']) {
    await expect(page.locator(`${list} .label`)).toHaveText(groups)
    await expect(page.locator(`${list} :is(a,[aria-disabled])`)).toHaveText(
      titles.map((title) => (title.startsWith('From ') ? `${title}Soon` : title)),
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

test('Each guide links to its sections and the next page and fades wide code on phones', async ({ page }) => {
  await page.goto('/docs/overview/')
  for (const [index, guide] of written.entries()) {
    await page.setViewportSize(SIZES[2])
    await expect(page.locator('h1')).toHaveText(guide.title)
    for (const list of ['.wide-only', '.fold nav']) {
      await expect(page.locator(`${list} [aria-current]`)).toHaveText(guide.title)
      expect(
        await page
          .locator(`${list} a[href^="/docs/"]`)
          .evaluateAll((links) => links.map((link) => link.getAttribute('href')).sort()),
      ).toEqual(written.map((entry) => `/docs/${entry.slug}/`).sort())
    }
    const ids = await page
      .locator('.prose h2')
      .evaluateAll((headings) => headings.map((node) => `#${node.id}`))
    expect(
      await page.locator('.toc a').evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual(ids)
    await page.setViewportSize(SIZES[0])
    const panel = page.locator('.code')
    await expect(panel).toHaveAttribute('tabindex', '0')
    await page.evaluate(() => document.fonts.ready)
    const overflows = await panel.evaluate((node) => node.scrollWidth > node.clientWidth + 1)
    await expect(panel).toHaveClass(overflows ? /more-right/ : /^code$/)
    await panel.evaluate((node) => {
      node.scrollLeft = node.scrollWidth
    })
    await expect(panel).not.toHaveClass(/more-right/)
    const next = written[index + 1]
    await page.locator('.next a').click()
    await expect(page).toHaveURL(new RegExp(next ? `/docs/${next.slug}/$` : '/start/$'))
  }
})

test('Short desktop screens show the full current guide and separate paragraphs', async ({ page }) => {
  for (const height of [720, 800]) {
    await page.setViewportSize({ width: 1280, height })
    for (const slug of ['capabilities-and-mit-license', 'faq']) {
      await page.goto(`/docs/${slug}/`)
      const side = page.locator('nav.side.wide-only')
      await expect(side.locator('[aria-current="page"]')).toBeInViewport({ ratio: 1 })
      const visible = await side.evaluate((nav) => {
        const box = nav.querySelector('[aria-current="page"]')?.getBoundingClientRect()
        const bounds = nav.getBoundingClientRect()
        return box && box.top >= bounds.top && box.bottom <= bounds.bottom
      })
      expect(visible).toBe(true)
      await expect(page.locator('.prose p + p').first()).toHaveCSS('margin-top', '12px')
    }
  }
})
