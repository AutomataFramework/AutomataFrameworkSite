import { expect, type FrameLocator, type Locator, type Page, test } from '@playwright/test'
import { contrast } from '../fixtures/contrast.ts'
import { colours, watchForTrouble } from './page.ts'

// Viewport, game frame height and controls height.
const sizes = [
  [360, 640, 532, 96],
  [640, 360, 360, 64],
  [810, 1080, 532, 96],
  [1080, 810, 360, 64],
  [1280, 720, 360, 64],
] as const

const button = (frame: FrameLocator, name: string | RegExp): Locator =>
  frame.getByRole('button', { name, exact: true })

async function ring(target: Locator): Promise<void> {
  await expect(target).toHaveCSS('outline-style', 'solid')
  await expect(target).toHaveCSS('outline-width', '3px')
}

async function switchWindows(page: Page): Promise<void> {
  const tabs = page.getByRole('group', { name: 'Switch window' })
  await expect(tabs).toBeVisible()
  expect((await tabs.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  await page.locator('#online-window-1').focus()
  for (const number of [2, 1]) {
    await page.keyboard.press(number === 2 ? 'ArrowRight' : 'ArrowLeft')
    const pick = page.getByRole('radio', { name: `Window ${number}` })
    await expect(pick).toBeChecked()
    await expect(pick).toBeFocused()
    const selector = `.online-tabs label[for="online-window-${number}"]`
    await ring(page.locator(selector))
    await expect(page.locator(selector)).toHaveCSS('outline-offset', '3px')
    for (const window of [1, 2]) {
      const seen = await colours(page, `.online-tabs label[for="online-window-${window}"]`)
      expect(contrast(seen.words, seen.ground)).toBeGreaterThanOrEqual(4.5)
      await expect(page.locator(`.window-${window} iframe`)).toBeVisible({ visible: number === window })
    }
  }
}

test('both games stay mounted across window switches and resizes', async ({ page }) => {
  const trouble = watchForTrouble(page)
  await page.goto('/examples/play-online/')
  const controls = page.locator('.online-controls iframe')
  const games = page.locator('.online-window iframe')
  await expect(games).toHaveCount(2)
  const frames = page.frames()
  expect(frames).toHaveLength(4)
  for (const [width, height, gameHeight, controlsHeight] of sizes) {
    await test.step(`${width} × ${height}`, async () => {
      await page.setViewportSize({ width, height })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const rectangles = await games.evaluateAll((elements) =>
        elements.map((one) => one.getBoundingClientRect()),
      )
      for (const rectangle of rectangles) expect(Math.abs(rectangle.height - gameHeight)).toBeLessThan(0.01)
      expect((await controls.boundingBox())?.height).toBe(controlsHeight)
      if (width <= 700) {
        await expect(page.locator('.frame').first()).toHaveCSS('width', `${width}px`)
        for (const frame of [page.locator('.frame').first(), controls])
          expect(await frame.boundingBox()).toMatchObject({ x: 0, width })
      }
      if (width < 1000) {
        await switchWindows(page)
      } else {
        await expect(page.locator('.online-tabs')).toBeHidden()
        for (const game of await games.all()) await expect(game).toBeVisible()
        const [left, right] = rectangles
        if (!left || !right) throw new Error('Missing a game window')
        expect(left.top).toBe(right.top)
        expect(left.right).toBeLessThan(right.left)
      }
      for (const frame of frames) expect(frame.isDetached()).toBe(false)
    })
  }
  const bar = controls.contentFrame()
  await button(bar, 'None').focus()
  for (const name of ['100 ms', '250 ms', 'Cut the line', 'Break the match']) {
    await page.keyboard.press('Tab')
    await expect(button(bar, name)).toBeFocused()
    await ring(button(bar, name))
  }
  expect(trouble()).toEqual([])
})

async function start(game: FrameLocator): Promise<void> {
  await game.owner().evaluate((element) => element.scrollIntoView({ block: 'center' }))
  await button(game, /^(Click|Tap) to try$/).click({ timeout: 15_000 })
  // The other window may already have saved the language choice.
  const language = button(game, 'Go on')
  const warning = button(game, 'OK')
  const multiplayer = button(game, 'Multiplayer')
  await expect(language.or(warning).or(multiplayer)).toBeVisible()
  if (await language.isVisible()) await language.click()
  await expect(warning.or(multiplayer)).toBeVisible()
  if (await warning.isVisible()) await warning.click()
  await multiplayer.click()
}

function tick(game: FrameLocator): Promise<number> {
  return game.locator('body').evaluate(() => {
    const demo = window as unknown as { __automata: { state(): { tick: number } } }
    return demo.__automata.state().tick
  })
}

for (const [width, height] of sizes) {
  test.describe(`${width} × ${height}`, () => {
    test('Play online joins, resyncs and reconnects', async ({ page }) => {
      test.setTimeout(90_000)
      const trouble = watchForTrouble(page)
      await page.setViewportSize({ width, height })
      await page.goto('/examples/play-online/')
      const first = page.frameLocator('.window-1 iframe')
      const second = page.frameLocator('.window-2 iframe')
      const controls = page.frameLocator('.online-controls iframe')
      await start(first)
      await button(first, /Make a room/).click()
      const code = await first.locator('.room h1').innerText()
      expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}$/)
      if (width < 1000) await page.locator('.online-tabs').getByText('Window 2').click()
      await start(second)
      await button(second, /Join a room/).click()
      for (const letter of code) await button(second, letter).click()
      await expect(second.locator('.room .mark')).toHaveCount(2)
      await button(second, 'Ready').click()
      if (width < 1000) await page.locator('.online-tabs').getByText('Window 1').click()
      await first.owner().evaluate((element) => element.scrollIntoView({ block: 'center' }))
      await button(first, 'Ready').click()
      for (const game of [first, second]) {
        await expect(game.getByRole('img', { name: /^Player [12]: Stars/ })).toHaveCount(2, {
          timeout: 15_000,
        })
      }

      const delay = button(controls, '100 ms')
      await delay.click()
      await expect(delay).toHaveAttribute('aria-pressed', 'true')
      await button(controls, 'Break the match').click()
      for (const notice of ['onlineSplit', 'onlineTogether']) {
        for (const game of [first, second])
          await expect(game.locator(`[data-notice="${notice}"]`)).toBeAttached({ timeout: 10_000 })
      }
      const cut = button(controls, 'Cut the line')
      await cut.click()
      await expect(second.locator('[data-notice="onlineYouLostLine"]')).toBeAttached()
      await expect(first.locator('[data-notice="onlineLostLine"]')).toBeVisible()
      const before = await tick(first)
      await expect.poll(() => tick(first)).toBeGreaterThan(before)
      await cut.click()
      await expect(first.locator('[data-notice="onlineBack"]')).toBeVisible({ timeout: 10_000 })
      await expect(second.locator('[data-notice="onlineYouLostLine"]')).toHaveCount(0)
      const returned = await tick(second)
      await expect.poll(() => tick(second)).toBeGreaterThan(returned)
      expect(trouble()).toEqual([])
    })
  })
}
