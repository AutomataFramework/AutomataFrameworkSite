import { expect } from '@playwright/test'
import { EXAMPLES } from '../../src/examples/list.ts'
import { CREATE, FIRST_PROMPT } from '../../src/site/starter.ts'
import { contrast } from '../fixtures/contrast.ts'
import { colours, fontsLoaded, SIZES, test, watchForTrouble } from './page.ts'

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('the home page shows the claim and sections in order', async ({ page }) => {
      const trouble = watchForTrouble(page)
      const response = await page.goto('/')
      expect(response?.status()).toBe(200)
      await expect(page).toHaveTitle('Automata: make a browser game with AI and actually finish it')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Make a browser game with AI and actually finish it.',
      )
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await expect(page.locator('header .brand')).toHaveAttribute('href', '/')
      await expect(page.locator('main .eyebrow')).toHaveText([
        'Why games stall',
        'One request, start to finish',
        'Already in the kit',
        'Play Demos',
        'Get started',
      ])
      await expect(page.locator('.logos-band')).toBeHidden()
      // Both fonts arrived: the safety header lets the site's own font files through.
      expect(await fontsLoaded(page)).toEqual(['Spline Sans Mono', 'Zen Kaku Gothic New'])

      // Nothing is wider than the screen.
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)

      // Every piece of words is easy to read on the ground (WCAG AA, 4.5 to 1).
      for (const selector of ['h1', 'main p', '.brand', 'footer a']) {
        const { words, ground } = await colours(page, selector)
        expect(contrast(words, ground), selector).toBeGreaterThanOrEqual(4.5)
      }
      expect(trouble()).toEqual([])
    })

    test('the home page offers four real demos and the count of the rest', async ({ page }) => {
      await page.goto('/')
      const plays = page.getByRole('link', { name: /^Play .* now$/ })
      await expect(plays).toHaveCount(4)
      await expect(page.locator('.card h3')).toHaveCount(4)
      for (const play of await plays.all()) {
        const to = await play.getAttribute('href')
        expect(EXAMPLES.map((example) => `/examples/${example.slug}/`)).toContain(to)
      }
      await page.getByRole('link', { name: `All ${EXAMPLES.length} demos` }).click()
      await expect(page).toHaveURL(/\/examples\/$/)
    })

    test('the keyboard reaches every link and control, with a ring you can see', async ({
      page,
      browserName,
    }) => {
      await page.goto('/')
      await expect(page.locator('.hero canvas')).toHaveAttribute('tabindex', '0')
      if (browserName === 'webkit') {
        const missed = await page
          .locator('a:visible,button:visible,summary:visible,pre:visible,canvas:visible[tabindex]')
          .evaluateAll((targets) =>
            targets
              .filter((target) => {
                if (!(target instanceof HTMLElement)) return true
                target.focus()
                const ringed = target.closest('canvas')?.parentElement ?? target
                return document.activeElement !== target || getComputedStyle(ringed).outlineStyle !== 'solid'
              })
              .map((target) => target.outerHTML.slice(0, 80)),
          )
        expect(missed).toEqual([])
        return
      }
      const stops = await page.locator('a,button,summary,input,pre,canvas').count()
      const last = page.locator('footer').getByRole('link', { name: 'Privacy' })
      for (
        let stop = 0;
        stop < stops && !(await last.evaluate((link) => link === document.activeElement));
        stop++
      ) {
        await page.keyboard.press('Tab')
        const { ring, what } = await page.evaluate(() => {
          const focused = document.activeElement as HTMLElement
          const proxy =
            focused instanceof HTMLInputElement
              ? focused.labels?.[0]
              : focused.closest('canvas')?.parentElement
          const ringed = proxy ?? focused
          return { ring: getComputedStyle(ringed).outlineStyle, what: ringed.outerHTML.slice(0, 80) }
        })
        expect(ring, what).toBe('solid')
      }
      await expect(last).toBeFocused()
    })

    test('the font licences link opens the licence notices', async ({ page }) => {
      await page.goto('/')
      const link = page.getByRole('link', { name: 'Font licences' })
      expect(Math.round((await link.boundingBox())?.height ?? 0)).toBeGreaterThanOrEqual(44)
      await link.click()
      await expect(page).toHaveURL(/\/licences\.txt$/)
      await expect(page.getByText('Copyright 2022 The Zen Project Authors')).toBeVisible()
    })
  })
}

test('the hero focus ring clears every clipping ancestor', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('.hero canvas:visible')
  await expect(canvas).toHaveAttribute('tabindex', '0')
  await canvas.focus()
  await expect(canvas).toBeFocused()
  const stage = page.locator('.hero .stage-view')
  await expect(stage).toHaveCSS('outline-style', 'solid')
  await expect(stage).toHaveCSS('outline-width', '3px')
  await expect(stage).toHaveCSS('outline-offset', '3px')
  expect(
    await stage.evaluate((node) => {
      const bounds = node.getBoundingClientRect()
      for (let parent = node.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent)
        const box = parent.getBoundingClientRect()
        if (style.overflowX !== 'visible' && (bounds.left - 6 < box.left || bounds.right + 6 > box.right))
          return false
        if (style.overflowY !== 'visible' && (bounds.top - 6 < box.top || bounds.bottom + 6 > box.bottom))
          return false
      }
      return true
    }),
  ).toBe(true)
})

test('file paths and editor names never overlap on tablets or landscape phones', async ({ page }) => {
  await page.goto('/')
  await fontsLoaded(page)
  await expect(page.locator('.tree li')).toHaveCount(5)
  for (const width of [768, 834, 844, 1024]) {
    await page.setViewportSize({ width, height: 768 })
    const overlaps = await page.locator('.tree li').evaluateAll((rows) =>
      rows
        .filter((row) => {
          const [path, label] = Array.from(row.children)
          if (!path || !label) throw Error('Missing path or editor')
          const range = document.createRange()
          range.selectNodeContents(path)
          const a = range.getBoundingClientRect()
          const b = label.getBoundingClientRect()
          return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
        })
        .map((row) => row.textContent),
    )
    expect(overlaps, String(width)).toEqual([])
  }
})

test('a primary action fits above the fold in landscape', async ({ page }) => {
  await page.goto('/')
  await fontsLoaded(page)
  for (const [width, height] of [
    [844, 390],
    [1024, 768],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.hero .ctas a').first()).toBeInViewport({ ratio: 1 })
  }
})

test('one request reads as three steps, by mouse and by keyboard', async ({ page }) => {
  await page.goto('/')
  const steps = page.getByRole('group', { name: 'One request in three steps' })
  const shows = async (step: number) => {
    for (const pane of [1, 2, 3])
      await expect(steps.locator(`.pane-${pane}`).first()).toBeVisible({ visible: pane === step })
  }
  await shows(1)
  await steps.getByText('The file edit', { exact: true }).click()
  await shows(2)
  await expect(steps.locator('.pane-2 .added')).toContainText('"coin-2"')
  // Safari leaves the focus where it was when a label is clicked, so the keyboard starts from the tabs themselves.
  await steps.getByRole('radio', { name: 'The file edit' }).focus()
  await page.keyboard.press('ArrowRight')
  await shows(3)
  await expect(steps.locator('label.tab-3')).toHaveCSS('outline-style', 'solid')
})

test('the art style switch redraws the picture, and the picture turns with the keys', async ({ page }) => {
  const trouble = watchForTrouble(page)
  await page.goto('/')
  const picture = page.locator('.hero canvas')
  const drawn = () => picture.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  const blank = () =>
    picture.evaluate((canvas: HTMLCanvasElement) => {
      const empty = Object.assign(document.createElement('canvas'), {
        width: canvas.width,
        height: canvas.height,
      })
      return canvas.toDataURL() === empty.toDataURL()
    })
  await expect.poll(blank).toBe(false)
  const modern = await drawn()
  const vintage = page.getByRole('button', { name: 'Vintage' })
  await vintage.click()
  await expect(vintage).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Modern' })).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(drawn).not.toBe(modern)
  const before = await drawn()
  await picture.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(drawn).not.toBe(before)
  await page.keyboard.press('ArrowLeft')
  await expect.poll(drawn).toBe(before)
  const box = await picture.boundingBox()
  if (!box) throw Error('The picture is not on the page.')
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2)
  await page.mouse.up()
  await expect.poll(drawn).not.toBe(before)
  expect(trouble()).toEqual([])
})

test('the prompt copies whole, with the command that works', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.locator('.hero [data-copy]').first().click()
  await expect(page.locator('.hero [data-copy]').first()).toContainText('Copied')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toBe(FIRST_PROMPT)
  expect(copied).toContain(CREATE)
})
