// The examples block (the owner's mockup; the owner moved the waitlist below it): above the waitlist, a list of examples
// grouped as the roadmap groups them, and the picked one running in a frame with its name, one line, its address,
// "Play full screen" and "See its files". Each example has its own page, /examples/<name>/, that opens with it picked.
// With scripts off: every pick is a link.
import { expect, type Page } from '@playwright/test'
import { EXAMPLES, EXAMPLES_HOST, GROUPS } from '../../src/examples/list.ts'
import { contrast } from '../fixtures/contrast.ts'
import { colours, SIZES, test, watchForTrouble } from './page.ts'

const FILES = 'https://github.com/AutomataFramework/AutomataFrameworkExamples/tree/main/examples'

/** Checks the block shows `slug` picked, everything about it right, and nothing the safety header blocked. */
async function showsPicked(page: Page, slug: string, heading: 1 | 2): Promise<void> {
  const example = EXAMPLES.find((one) => one.slug === slug)
  if (!example) throw new Error(`No example ${slug} in the list.`)
  const list = page.getByRole('navigation', { name: 'Pick an example' })
  // Narrow, the row holds names only; the group's name shows above the example instead.
  if (!narrow(page))
    for (const group of GROUPS) await expect(list.getByText(group.label, { exact: true })).toBeVisible()
  for (const one of EXAMPLES) {
    const row = list.getByRole('link', { name: one.name, exact: true })
    await expect(row).toHaveAttribute('href', `/examples/${one.slug}/`)
    if (one.slug === slug) await expect(row).toHaveAttribute('aria-current', 'page')
    else await expect(row).not.toHaveAttribute('aria-current')
  }
  const frame = page.locator('#examples iframe')
  await expect(frame).toHaveAttribute('src', `${EXAMPLES_HOST}/${slug}/`)
  await expect(frame).toHaveAttribute('title', example.name)
  await expect(page.getByRole('heading', { level: heading, name: example.name })).toBeVisible()
  await expect(page.getByText(example.line, { exact: true })).toBeVisible()
  await expect(page.getByText(`automataframework.com/examples/${slug}/`, { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Play full screen' })).toHaveAttribute(
    'href',
    `${EXAMPLES_HOST}/${slug}/`,
  )
  await expect(page.getByRole('link', { name: 'See its files' })).toHaveAttribute(
    'href',
    `${FILES}/${example.folder}`,
  )
  // The frame loaded: the safety header let the examples' address through.
  await expect.poll(() => page.frames().some((one) => one.url() === `${EXAMPLES_HOST}/${slug}/`)).toBe(true)
  if (narrow(page)) await rowShowsPickedAndMore(page)
}

/** The example's top bar, as tall as the shell draws it. */
const exampleBar = 52
/** The controls strip under the game: 64 px when the example is 720 px wide or more, else 96 (the shell's rule). */
const stripFor = (width: number): number => (width >= 720 ? 64 : 96)
/** The shell hides the strip when the game's box would be shorter than this with it. */
const smallestGame = 120

/**
 * The example fills its column and its frame holds the bar, a 16 by 9 game and the strip under it, so the game meets
 * no black band above or below (2 px slack) and the strip has room to show, even on the small phone.
 */
async function fitsBarGameAndStrip(page: Page): Promise<void> {
  const inside = await page
    .locator('#examples iframe')
    .evaluate((frame) => ({ width: frame.clientWidth, height: frame.clientHeight }))
  const column = await page.locator('#examples .picked .above').boundingBox()
  expect(
    Math.abs(inside.width + 2 - (column?.width ?? 0)),
    'the example is as wide as its column',
  ).toBeLessThanOrEqual(1)
  const strip = stripFor(inside.width)
  const game = inside.height - exampleBar - strip
  expect(
    Math.abs(game - (inside.width * 9) / 16),
    `the game is 16 by 9 at ${inside.width} wide`,
  ).toBeLessThanOrEqual(2)
  expect(game, 'room for the strip').toBeGreaterThanOrEqual(smallestGame)
}

const narrow = (page: Page): boolean => (page.viewportSize()?.width ?? 0) <= 700

/** Narrow: the picked name sits wholly inside the row, and the start of another name shows, so a swipe is clear. */
async function rowShowsPickedAndMore(page: Page): Promise<void> {
  const nav = await page.locator('#examples nav').boundingBox()
  if (!nav) throw new Error('No examples row.')
  // The row's right edge fades out over its last 15 percent, so only what starts before that is seen.
  const seenTo = nav.x + nav.width * 0.85
  const picked = await page.locator('#examples nav a[aria-current]').boundingBox()
  expect(picked?.x ?? -1, 'the picked name starts inside the row').toBeGreaterThanOrEqual(nav.x)
  expect((picked?.x ?? 0) + (picked?.width ?? 0), 'the picked name ends inside the row').toBeLessThanOrEqual(
    seenTo,
  )
  const others = await page.locator('#examples nav a:not([aria-current])').all()
  const starts = await Promise.all(others.map(async (other) => (await other.boundingBox())?.x ?? Infinity))
  expect(Math.min(...starts), 'another name starts where it can be seen').toBeLessThan(seenTo - 24)
}

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('the home page shows the examples above the waitlist, the first one running', async ({ page }) => {
      const trouble = watchForTrouble(page)
      await page.goto('/')
      await showsPicked(page, EXAMPLES[0]?.slug ?? '', 2)
      const join = await page.locator('#join').boundingBox()
      const block = await page.locator('#examples').boundingBox()
      expect(join?.y ?? 0, 'the waitlist starts below the examples').toBeGreaterThanOrEqual(
        (block?.y ?? 0) + (block?.height ?? 0),
      )
      await expect(page.getByRole('link', { name: 'Put your name on the waitlist' })).toHaveAttribute(
        'href',
        '/#join',
      )

      // Wide: the list on the left of the example. Narrow: the names in one row right above it.
      const list = await page.getByRole('navigation', { name: 'Pick an example' }).boundingBox()
      const frame = await page.locator('#examples iframe').boundingBox()
      if (size.width > 700) expect((list?.x ?? 0) + (list?.width ?? 0)).toBeLessThanOrEqual(frame?.x ?? 0)
      else {
        expect((list?.y ?? 0) + (list?.height ?? 0)).toBeLessThanOrEqual(frame?.y ?? 0)
        const rows = await page
          .locator('#examples nav a')
          .evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().top)))
        expect(new Set(rows).size).toBe(1)
      }
      await fitsBarGameAndStrip(page)
      // Every row and button is big enough for a thumb.
      for (const target of await page.locator('#examples nav a, #examples .actions a').all())
        expect(Math.round((await target.boundingBox())?.height ?? 0)).toBeGreaterThanOrEqual(44)

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
      const words = [
        ...(size.width > 700 ? ['nav p'] : []),
        'nav a[aria-current]',
        'nav a:not([aria-current])',
        'h2',
        '.line',
        '.address',
        '.more',
      ]
      for (const selector of words) {
        const seen = await colours(page, `#examples ${selector}`)
        expect(contrast(seen.words, seen.ground), selector).toBeGreaterThanOrEqual(4.5)
      }
      expect(trouble()).toEqual([])
    })

    test('picking an example opens its own page, with it picked', async ({ page }) => {
      const trouble = watchForTrouble(page)
      const last = EXAMPLES.at(-1)
      if (!last) throw new Error('The list is empty.')
      await page.goto('/')
      await page
        .getByRole('navigation', { name: 'Pick an example' })
        .getByRole('link', { name: last.name })
        .click()
      await expect(page).toHaveURL(new RegExp(`/examples/${last.slug}/$`))
      await expect(page).toHaveTitle(`${last.name}: an Automata example`)
      await showsPicked(page, last.slug, 1)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        `${last.name}: an Automata example`,
      )
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `https://automataframework.com/examples/${last.slug}.png`,
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
      // The way back: the waitlist on the home page.
      await page.getByRole('link', { name: 'Put your name on the waitlist' }).click()
      await expect(page).toHaveURL(/\/#join$/)
      // It lands with room above "Be first in line.", not flush against the top of the screen.
      await expect(page.getByRole('heading', { name: 'Be first in line.' })).toBeInViewport()
      const landed = await page.getByRole('heading', { name: 'Be first in line.' }).boundingBox()
      expect(landed?.y ?? 0, 'room above the waitlist heading').toBeGreaterThanOrEqual(32)
      expect(trouble()).toEqual([])
    })
  })
}

test('every example page is there, and its share picture', async ({ request }) => {
  for (const example of EXAMPLES) {
    expect((await request.get(`/examples/${example.slug}/`)).status(), example.slug).toBe(200)
    const picture = await request.get(`/examples/${example.slug}.png`)
    expect(picture.status(), example.slug).toBe(200)
    expect(picture.headers()['content-type'], example.slug).toBe('image/png')
  }
})

test('the keyboard reaches every example with a ring you can see', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari moves Tab to links only with Option held')
  await page.goto('/')
  const first = page.getByRole('navigation', { name: 'Pick an example' }).getByRole('link').first()
  await first.focus()
  for (const example of EXAMPLES) {
    const row = page.getByRole('link', { name: example.name, exact: true })
    await expect(row).toBeFocused()
    expect(await row.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid')
    await page.keyboard.press('Tab')
  }
})
