// The gallery of demos, and the page of each one with the demo playing beside the names of the others.
// With scripts off: every pick is a link.
import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test'
import { EXAMPLES, EXAMPLES_HOST, GROUPS, playAddress } from '../../src/examples/list.ts'
import { contrast } from '../fixtures/contrast.ts'
import { colours, SIZES, test, watchForTrouble } from './page.ts'

const FILES = 'https://github.com/AutomataFramework/AutomataFrameworkExamples/tree/main/examples'

/** Checks the block shows `slug` picked, everything about it right, and nothing the safety header blocked. */
async function showsPicked(page: Page, slug: string): Promise<void> {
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
  const frames = page.locator('#examples iframe')
  const expected = example.twoWindows
    ? ([
        ['?embed=1&window=1&channel=site-play-online', `${example.name}, Window 1`],
        ['?embed=1&window=2&channel=site-play-online', `${example.name}, Window 2`],
        ['?controls=1&theme=site&channel=site-play-online', `${example.name} controls`],
      ] as const)
    : ([['', example.name]] as const)
  await expect(frames).toHaveCount(expected.length)
  for (const [index, [query, title]] of expected.entries()) {
    const address = `${EXAMPLES_HOST}/${slug}/${query}`
    await expect(frames.nth(index)).toHaveAttribute('src', address)
    await expect(frames.nth(index)).toHaveAttribute('title', title)
    await expect.poll(() => page.frames().some((one) => one.url() === address)).toBe(true)
  }
  await expect(page.getByRole('heading', { level: 1, name: example.name })).toBeVisible()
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
  if (narrow(page)) await rowShowsPickedAndMore(page)
}

/** The example's top bar, as tall as the shell draws it. */
const exampleBar = 52
/** The controls strip under the game: 64 px when the example is 720 px wide or more, else 96 (the shell's rule). */
const stripFor = (width: number): number => (width >= 720 ? 64 : 96)
/** The shell hides the strip when the game's box would be shorter than this with it. */
const smallestGame = 120

// Tall layouts and sideways phones reserve at least 80% of the screen. Picture layouts use the game ratio.
function frameHeight(width: number, screen: number, phone: boolean): number {
  const sixteenByNine = (width * 9) / 16 + exampleBar + stripFor(width)
  const wanted = phone ? Math.max(sixteenByNine, screen * 0.8) : sixteenByNine
  return Math.min(screen, wanted)
}

/**
 * The example fills its column and its frame is as tall as `frameHeight` says (2 px slack), with room for the strip
 * under the game, even on the small phone. Gives the game's box: the frame less the bar and the strip.
 */
async function frameFits(page: Page): Promise<{ width: number; height: number }> {
  const inside = await page
    .locator('#examples iframe')
    .evaluate((frame) => ({ width: frame.clientWidth, height: frame.clientHeight }))
  const column = await page.locator('#examples .picked .frame').boundingBox()
  const picture = (await page.locator('[data-frame=picture]').count()) > 0
  expect(
    Math.abs(inside.width + 2 - (column?.width ?? 0)),
    'the example is as wide as its column',
  ).toBeLessThanOrEqual(1)
  const screen = page.viewportSize()?.height ?? 0
  expect(
    Math.abs(
      inside.height -
        frameHeight(
          inside.width,
          screen,
          narrow(page) && (!picture || (page.viewportSize()?.width ?? 0) > screen),
        ),
    ),
    `the frame's height at ${inside.width} wide on a ${screen} px tall screen`,
  ).toBeLessThanOrEqual(2)
  const game = inside.height - exampleBar - stripFor(inside.width)
  expect(game, 'room for the strip').toBeGreaterThanOrEqual(smallestGame)
  return { width: inside.width, height: game }
}

const narrow = (page: Page): boolean => (page.viewportSize()?.width ?? 0) < 720

// Firefox can report the new URL and title before the stylesheet has laid out the page.
async function waitForLayout(page: Page): Promise<void> {
  await page.waitForLoadState('load')
  await page.evaluate(() => document.fonts.ready)
}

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

/** Let the actual game load instead of the journey fixture's still frame. */
async function realExample(page: Page, path: string): Promise<FrameLocator> {
  await page.unroute(`${EXAMPLES_HOST}/**`)
  await page.goto(path)
  const example = page.frameLocator('#examples iframe')
  await expect(example.locator('[data-automata="box"]'), 'the examples Worker did not answer').toBeVisible({
    timeout: 15_000,
  })
  return example
}

test('the gallery plays, filters and finds every demo', async ({ page }) => {
  const trouble = watchForTrouble(page)
  await page.goto('/examples/')
  const cards = page.locator('.card:visible')
  await expect(cards.getByRole('heading', { level: 2 })).toHaveText(EXAMPLES.map((example) => example.name))
  for (const group of GROUPS) {
    await page.getByRole('radio', { name: `${group.label} ${group.examples.length}` }).check({ force: true })
    await expect(cards.getByRole('heading', { level: 2 })).toHaveText(
      group.examples.map((example) => example.name),
    )
  }
  await page.getByRole('radio', { name: `All ${EXAMPLES.length}` }).focus()
  await page.keyboard.press('Space')
  await expect(cards).toHaveCount(EXAMPLES.length)
  await page.getByRole('button', { name: 'Find a demo' }).click()
  await page.locator('#site-search').fill('little helpers')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/examples\/little-helpers\/$/)
  await page.goBack()
  await page.getByRole('link', { name: 'Play Open a window now' }).click()
  await expect(page).toHaveURL(/\/examples\/open-a-window\/$/)
  expect(trouble()).toEqual([])
})

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('the first Tab reaches the wordmark after the real example loads', async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'Safari moves Tab to links only with Option held')
      const example = await realExample(page, `/examples/${EXAMPLES[0]?.slug}/`)
      await expect(example.getByRole('button', { name: /^(Click|Tap) to try$/ })).toBeVisible()
      await page.keyboard.press('Tab')
      await expect(page.locator('header .brand')).toBeFocused()
    })

    test('a demo page shows its demo beside the names of the others', async ({ page }) => {
      const trouble = watchForTrouble(page)
      const first = EXAMPLES[0]?.slug ?? ''
      await page.goto(`/examples/${first}/`)
      await showsPicked(page, first)
      await expect(page.locator('#examples')).toHaveCSS('user-select', 'none')
      await expect(page.locator('#examples .picked')).toHaveCSS('user-select', 'none')
      await expect(page.locator('#examples .title')).toHaveCSS('user-select', 'none')
      await expect(page.locator('#examples .line').first()).toHaveCSS('user-select', 'none')
      await expect(page.locator('main .band')).not.toHaveCSS('user-select', 'none')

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
      await frameFits(page)
      // Every row and button is big enough for a thumb.
      for (const target of await page.locator('#examples nav a, #examples .ctas a').all()) {
        await expect(target).toHaveCSS('user-select', 'none')
        expect(Math.round((await target.boundingBox())?.height ?? 0)).toBeGreaterThanOrEqual(44)
      }

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
      const words = [
        ...(size.width > 700 ? ['nav p'] : []),
        'nav a[aria-current]',
        'nav a:not([aria-current])',
        'h1',
        'p.line',
        '.address',
        '.button',
        '.button.line',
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
      await page.goto(`/examples/${EXAMPLES[0]?.slug}/`)
      await page
        .getByRole('navigation', { name: 'Pick an example' })
        .getByRole('link', { name: last.name })
        .click()
      await expect(page).toHaveURL(new RegExp(`/examples/${last.slug}/$`))
      await expect(page).toHaveTitle(`${last.name}: an Automata demo`)
      await waitForLayout(page)
      await showsPicked(page, last.slug)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        `${last.name}: an Automata demo`,
      )
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `https://automataframework.com/examples/${last.slug}.png`,
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
      await page.locator('main').getByRole('link', { name: 'Start free' }).click()
      await expect(page).toHaveURL(/\/docs\/$/)
      await expect(page.locator('h1')).toHaveText('Make your first game.')
      expect(trouble()).toEqual([])
    })
  })
}

/** The smallest phone the framework is built for, held upright and sideways (rows 4-m and 5-y). */
const SMALLEST = [
  {
    name: 'smallest phone upright',
    width: 360,
    height: 640,
    game: (box: { width: number; height: number }) => Math.abs(box.height - (box.width * 9) / 16) < 2,
  },
  // Sideways the frame is the whole screen and the game gets the 212 px box the framework fits its controls in.
  {
    name: 'smallest phone sideways',
    width: 640,
    height: 360,
    game: (box: { width: number; height: number }) => box.height === 212,
  },
] as const

for (const size of SMALLEST) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test("the example's frame gives the game a box it can fill", async ({ page }) => {
      const trouble = watchForTrouble(page)
      await page.goto(`/examples/${EXAMPLES[0]?.slug}/`)
      if (size.width === 360) {
        await page.evaluate(() => document.fonts.ready)
        await rowShowsPickedAndMore(page)
      }
      await expect(page.locator('#examples iframe')).toBeVisible()
      const game = await frameFits(page)
      expect(size.game(game), `the game's box is ${game.width} by ${game.height}`).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
      expect(trouble()).toEqual([])
    })
  })
}

// Viewport width and height, then the frame's client width, height with a pane and height without one.
const FRAME_SIZES = [
  [360, 640, 310, 640, 512],
  [390, 844, 340, 675, 675],
  [640, 360, 590, 360, 360],
  [820, 1180, 522, 714, 442],
  [1366, 700, 662, 700, 520],
  [1366, 663, 662, 663, 520],
  [1280, 720, 662, 720, 520],
  [1440, 900, 662, 792, 520],
] as const

/** Resize the same live example so the selected file or save message survives every layout change. */
async function checkFrames(
  page: Page,
  checkPane?: (width: number, height: number) => Promise<void>,
): Promise<void> {
  const frame = page.locator('#examples iframe')
  for (const [width, height, frameWidth, withPane, withoutPane] of FRAME_SIZES) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height })
      const frameHeight = checkPane ? withPane : withoutPane
      expect(await frame.evaluate((element) => [element.clientWidth, element.clientHeight])).toEqual([
        frameWidth,
        frameHeight,
      ])
      if (checkPane) {
        // The embedded document can receive its resize after the parent has laid out the frame.
        await expect
          .poll(() =>
            frame
              .contentFrame()
              .locator('body')
              .evaluate(() => [innerWidth, innerHeight]),
          )
          .toEqual([frameWidth, frameHeight])
        await checkPane(frameWidth, frameHeight)
      }
    })
  }
}

async function openPane(page: Page, slug: string): Promise<FrameLocator> {
  const example = await realExample(page, `/examples/${slug}/`)
  await example.getByRole('button', { name: /^(Click|Tap) to try$/ }).click()
  await example.getByRole('button', { name: 'Go on' }).click()
  return example
}

/** Check the pane and each visible row, including the status, in the frame's own coordinates.
 * The editor inside its row can scroll through a file, but the pane itself must never need scrolling. */
async function paneFits(pane: Locator): Promise<void> {
  const overflow = await pane.evaluate(async (element) => {
    await document.fonts.ready
    const bounds = element.getBoundingClientRect()
    let past = Math.max(0, -bounds.left, -bounds.top, bounds.right - innerWidth, bounds.bottom - innerHeight)
    past = Math.max(
      past,
      element.scrollWidth - element.clientWidth,
      element.scrollHeight - element.clientHeight,
    )
    for (const row of element.children) {
      const rect = row.getBoundingClientRect()
      if (!rect.height) continue
      // Firefox can paint a glyph beyond its line box. Measure visible text against the pane
      // and check scroll overflow only where the row itself can clip it.
      const style = getComputedStyle(row)
      if (style.overflowX !== 'visible') past = Math.max(past, row.scrollWidth - row.clientWidth)
      if (style.overflowY !== 'visible') past = Math.max(past, row.scrollHeight - row.clientHeight)
      const boxes = [rect]
      if (row.matches('[role="status"], p')) {
        const range = document.createRange()
        range.selectNodeContents(row)
        boxes.push(range.getBoundingClientRect())
      }
      for (const box of boxes) {
        past = Math.max(
          past,
          bounds.left - box.left,
          bounds.top - box.top,
          box.right - bounds.right,
          box.bottom - bounds.bottom,
        )
      }
    }
    return past
  })
  expect(overflow, 'pixels clipped by the pane or frame').toBe(0)
}

test('Change it live shows the whole file name and mistake', async ({ page }) => {
  const example = await openPane(page, 'change-it-live')
  const pane = example.locator('.live-pane')
  const select = pane.getByRole('combobox', { name: 'Pick a file' })
  const label = 'One with a mistake'
  await select.selectOption({ label })
  const status = pane.getByRole('status')
  await expect(status).toContainText('Line 7: "speed" should be a number')
  const keeps = status.getByText('The game keeps the last good file.')
  await checkFrames(page, async () => {
    await expect(status).toBeVisible()
    await expect(keeps).toBeVisible()
    await expect(select).toBeVisible()
    await expect(select.locator('option:checked')).toHaveText(label)
    await paneFits(pane)
    // A native select can truncate its label without reporting scroll overflow.
    const spare = await select.evaluate((field, text) => {
      const style = getComputedStyle(field)
      const context = document.createElement('canvas').getContext('2d')
      if (!context) throw new Error('Cannot measure the file name.')
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      return (
        field.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        context.measureText(text).width
      )
    }, label)
    expect(spare, 'space left after the selected name').toBeGreaterThanOrEqual(0)
  })
})

test('One more episode shows the save status and the Deluxe note when it fits', async ({ page }) => {
  const example = await openPane(page, 'one-more-episode')
  const pane = example.locator('.edition-pane')
  await pane.getByRole('button', { name: 'Break my newest save' }).click()
  const status = pane.getByRole('status')
  await expect(status).toHaveText('Nothing is saved yet. Collect a star first.')
  const note = pane.getByText('Deluxe also opens the second episode, Night.', { exact: true })
  await checkFrames(page, async (width, height) => {
    await expect(status).toBeVisible()
    await expect(note).toBeVisible({ visible: width >= 498 && height > 500 })
    await paneFits(pane)
  })
})

test('Wide world keeps its original frame size without a pane', async ({ page }) => {
  await realExample(page, '/examples/wide-world/')
  await checkFrames(page)
})

/** Step 10c's example, played for real from the examples' Worker, so its canvas can be measured in the frame. */
const wideWorld = 'wide-world'

for (const size of [...SIZES, ...SMALLEST]) {
  test.describe(`${size.name}, the real example`, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('Wide world fills the game box its frame gives it', async ({ page, browserName }) => {
      test.skip(
        browserName !== 'chromium',
        'the game draws with WebGL, which only Chromium runs headless here',
      )
      const example = await realExample(page, `/examples/${wideWorld}/`)
      const box = example.locator('[data-automata="box"]')
      await showsPicked(page, wideWorld)
      const game = await frameFits(page)
      const measure = () =>
        box.evaluate((one) => {
          const sides = (element: Element | null) => {
            const rect = element?.getBoundingClientRect()
            return {
              left: rect?.left ?? 0,
              top: rect?.top ?? 0,
              right: rect?.right ?? 0,
              bottom: rect?.bottom ?? 0,
            }
          }
          return {
            box: sides(one),
            canvas: sides(one.querySelector('canvas') ?? document.querySelector('canvas')),
          }
        })
      // The canvas takes its place on the game's first fitted frame, a moment after the box shows.
      await expect
        .poll(async () => {
          const { box: game, canvas } = await measure()
          return canvas.left <= game.left && canvas.top <= game.top && canvas.right >= game.right
        })
        .toBe(true)
      const measured = await measure()
      // The game's box runs from the example's bar across the whole frame, at least down to its strip (under "Click
      // to try" it runs on under the strip), and the canvas covers all of that box: no black band anywhere.
      const tolerance = 1
      expect(measured.box.left, 'the game box starts at the left edge').toBeLessThanOrEqual(tolerance)
      expect(measured.box.right, 'the game box reaches the right edge').toBeGreaterThanOrEqual(
        game.width - tolerance,
      )
      expect(
        Math.abs(measured.box.top - exampleBar),
        'the game box starts under the bar',
      ).toBeLessThanOrEqual(tolerance)
      expect(measured.box.bottom, 'the game box reaches the strip').toBeGreaterThanOrEqual(
        exampleBar + game.height - tolerance,
      )
      expect(measured.canvas.left, 'the canvas covers the box on the left').toBeLessThanOrEqual(
        measured.box.left,
      )
      expect(measured.canvas.top, 'the canvas covers the box at the top').toBeLessThanOrEqual(
        measured.box.top,
      )
      expect(measured.canvas.right, 'the canvas covers the box on the right').toBeGreaterThanOrEqual(
        measured.box.right,
      )
      expect(measured.canvas.bottom, 'the canvas covers the box at the bottom').toBeGreaterThanOrEqual(
        measured.box.bottom,
      )
    })
  })
}

async function openTouchExample(page: Page): Promise<FrameLocator> {
  const example = await realExample(page, `/examples/${wideWorld}/`)
  await expect(example.getByRole('button', { name: 'Tap to try' })).toBeVisible()
  await waitForLayout(page)
  return example
}

/** Return the parent scroll position just before the drag. */
async function swipeUp(page: Page, target: Locator): Promise<number> {
  // Centre the target so even the sideways top bar has room for an upward drag.
  const area = await target.boundingBox()
  if (!area) throw new Error('Missing swipe target')
  const centre = area.y + area.height / 2
  const before = await page.evaluate((y) => {
    window.scrollBy(0, y - window.innerHeight / 2)
    return window.scrollY
  }, centre)
  await expect(target).toBeInViewport({ ratio: 0.5 })
  const start = await target.boundingBox()
  if (!start) throw new Error('Missing swipe target after scrolling')
  const x = start.x + start.width / 2
  const y = start.y + start.height / 2
  // A DOM touch event alone cannot exercise the browser's scrolling across the frame boundary.
  const session = await page.context().newCDPSession(page)
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let step = 1; step <= 8; step++) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: y - step * 10 }],
      })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } finally {
    await session.detach()
  }
  return before
}

for (const size of SMALLEST) {
  test.describe(`${size.name}, touch in Wide world`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: true })
    test.skip(
      ({ browserName }) => browserName !== 'chromium',
      'touch drags use the Chromium DevTools Protocol',
    )

    for (const selector of ['.automata-top-bar', '.automata-controls-banner']) {
      test.describe(selector, () => {
        test('swiping up on the top bar or controls strip scrolls the page', async ({ page }) => {
          const example = await openTouchExample(page)
          const before = await swipeUp(page, example.locator(selector))
          await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
        })
      })
    }

    test('swiping up on the game leaves the page still', async ({ page }) => {
      await test.step('before tapping to try, a swipe scrolls the page without starting the game', async () => {
        const example = await openTouchExample(page)
        const before = await swipeUp(page, example.locator('[data-automata="box"]'))
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
        await expect(example.getByRole('button', { name: 'Tap to try' })).toBeVisible()
      })

      const example = await openTouchExample(page)
      const start = example.getByRole('button', { name: 'Tap to try' })
      await start.tap()
      await expect(start).not.toBeAttached()
      const before = await swipeUp(page, example.locator('[data-automata="box"]'))
      // Let the compositor deliver any movement before checking that the page stayed put.
      await page.evaluate(async () => {
        for (let frame = 0; frame < 10; frame++) await new Promise(requestAnimationFrame)
      })
      expect(await page.evaluate(() => window.scrollY)).toBe(before)
    })

    if (size.width === 360) {
      test('the whole touch hint fits in the 310 px frame during play', async ({ page }) => {
        const example = await realExample(page, `/examples/${wideWorld}/`)
        const frame = page.locator('#examples iframe')
        await frame.scrollIntoViewIfNeeded()
        expect(await frame.evaluate((element) => element.clientWidth)).toBe(310)
        await example.getByRole('button', { name: 'Tap to try' }).tap()
        const strip = example.locator('.automata-controls-banner[data-slide="touch"]')
        const line = strip.locator('.slide[aria-current="true"] .line')
        await expect(line).toHaveText('Tap a button')
        await example.getByRole('button', { name: 'Go on' }).tap()
        // Devices with software rendering can show a performance warning before the menu.
        const warning = example.getByRole('button', { name: 'OK', exact: true })
        const play = example.getByRole('button', { name: 'New game' })
        await expect(warning.or(play)).toBeVisible()
        if (await warning.isVisible()) await warning.tap()
        await play.tap()
        await expect(line).toHaveText('Use the buttons on the screen')
        await expect(line).toBeInViewport({ ratio: 1 })
        const overflow = await line.evaluate(async (hint) => {
          await document.fonts.ready
          return hint.scrollWidth - hint.clientWidth
        })
        expect(overflow).toBeLessThanOrEqual(0)
      })
    }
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

test('every example answers at its full-screen address', async ({ request }) => {
  for (const example of EXAMPLES) {
    const address = playAddress(example)
    expect((await request.get(address)).status(), address).toBe(200)
  }
})

test('the keyboard reaches every example with a ring you can see', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari moves Tab to links only with Option held')
  await page.goto(`/examples/${EXAMPLES[0]?.slug}/`)
  const first = page.getByRole('navigation', { name: 'Pick an example' }).getByRole('link').first()
  await first.focus()
  for (const example of EXAMPLES) {
    const row = page.locator('#examples nav').getByRole('link', { name: example.name, exact: true })
    await expect(row).toBeFocused()
    expect(await row.evaluate((link) => getComputedStyle(link).outlineStyle)).toBe('solid')
    await page.keyboard.press('Tab')
  }
})

async function pictureFits(frame: FrameLocator) {
  const box = frame.locator('[data-automata="box"]')
  await expect
    .poll(() =>
      box.evaluate((element) => {
        const area = element.getBoundingClientRect()
        const canvases = [...element.querySelectorAll('canvas')].map((canvas) =>
          canvas.getBoundingClientRect(),
        )
        return (
          Math.abs(area.width - innerWidth) <= 2 &&
          canvases.some(
            (canvas) =>
              Math.abs(canvas.width - area.width) <= 2 &&
              Math.abs(canvas.top - area.top) <= 8 &&
              Math.abs(canvas.bottom - area.bottom) <= 8,
          )
        )
      }),
    )
    .toBe(true)
  const small = await box.evaluate((element) =>
    [...element.querySelectorAll('*')]
      .filter(
        (node) =>
          node.getBoundingClientRect().width &&
          [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent?.trim()) &&
          parseFloat(getComputedStyle(node).fontSize) < 12,
      )
      .map((node) => node.textContent),
  )
  expect(small).toEqual([])
}
for (const { slug } of EXAMPLES) {
  test.describe(slug, () => {
    test.use({ viewport: { width: 360, height: 640 }, hasTouch: true })
    test('the phone picture fills the game box before and during play', async ({ page }) => {
      test.setTimeout(60000)
      await page.unroute(`${EXAMPLES_HOST}/**`)
      await page.goto(`/examples/${slug}/`)
      const frame = page.frameLocator('#examples iframe').first()
      const button = (name: RegExp) => frame.getByRole('button', { name })
      const enter = button(/^(Tap|Click) to try$/)
      await expect(enter).toBeVisible({ timeout: 15000 })
      await pictureFits(frame)
      await enter.tap()
      const pause = button(/^Pause$/)
      const action = button(/^(Go on|OK|Play upright anyway|New game|Play|Single player)$/)
      for (let step = 0; step < 6; step++) {
        await expect(action.or(pause).first()).toBeVisible({ timeout: 12000 })
        if ((await pause.isVisible()) && !(await action.first().isVisible())) break
        if (await button(/^(New game|Play|Single player)$/).isVisible()) {
          await expect
            .poll(() =>
              frame.locator('[data-automata="box"] button:visible').evaluateAll((nodes) =>
                nodes
                  .filter((node) => {
                    const rect = node.getBoundingClientRect()
                    const bounds = node.closest('[data-automata="box"]')?.getBoundingClientRect()
                    return (
                      !bounds ||
                      rect.bottom > bounds.bottom + 1 ||
                      rect.top < bounds.top - 1 ||
                      rect.left < bounds.left - 1 ||
                      rect.right > bounds.right + 1
                    )
                  })
                  .map((node) => node.textContent),
              ),
            )
            .toEqual([])
        }
        await action.first().tap()
      }
      await expect(pause).toBeVisible()
      await pictureFits(frame)
      const hint = frame
        .locator('.slide[aria-current=true] .line')
        .filter({ hasText: 'Use the buttons on the screen' })
        .first()
      if (await hint.isVisible())
        expect(await hint.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
    })
  })
}
