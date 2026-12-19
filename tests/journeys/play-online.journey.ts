import { expect, type FrameLocator, type Locator, type Page, test } from '@playwright/test'
import { contrast } from '../fixtures/contrast.ts'
import { colours, watchForTrouble } from './page.ts'

// Viewport, game frame height and controls height.
const sizes = [
  [360, 640, 540, 96],
  [640, 360, 360, 64],
  [810, 1080, 540, 96],
  [1080, 810, 540, 64],
  [1280, 720, 540, 64],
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
    const label = page.locator(`#examples .online-tabs label[for="online-window-${number}"]`)
    await ring(label)
    await expect(label).toHaveCSS('outline-offset', '3px')
    await expect(label).toHaveCSS('user-select', 'none')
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

async function checkJoinPanel(game: FrameLocator): Promise<void> {
  const panel = game.locator('.lobby.entry')
  await expect(panel).toBeVisible()
  const layout = await panel.evaluate((element) => {
    const bounds = element.getBoundingClientRect()
    const buttons = Array.from(element.querySelectorAll('button'), (key) => {
      const box = key.getBoundingClientRect()
      return {
        name: key.getAttribute('aria-label') ?? key.innerText,
        inside:
          box.width > 0 &&
          box.height > 0 &&
          box.left > Math.max(0, bounds.left) &&
          box.right < Math.min(innerWidth, bounds.right) &&
          box.top > Math.max(0, bounds.top) &&
          box.bottom < Math.min(innerHeight, bounds.bottom),
      }
    })
    return {
      overflowX: element.scrollWidth - element.clientWidth,
      overflowY: element.scrollHeight - element.clientHeight,
      scroll: [scrollX, scrollY, element.scrollLeft, element.scrollTop],
      buttons,
    }
  })
  expect(layout.overflowX).toBeLessThanOrEqual(0)
  expect(layout.overflowY).toBeLessThanOrEqual(0)
  expect(layout.scroll).toEqual([0, 0, 0, 0])
  const keys = [...'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 'Delete', 'Paste', '‹ Back']
  expect(layout.buttons.map((key) => key.name).sort()).toEqual(keys.sort())
  expect(layout.buttons.filter((key) => !key.inside)).toEqual([])
}

function tick(game: FrameLocator): Promise<number> {
  return game.locator('body').evaluate(() => {
    const demo = window as unknown as { __automata: { state(): { tick: number } } }
    return demo.__automata.state().tick
  })
}

async function checkResync(first: FrameLocator, second: FrameLocator): Promise<void> {
  const after = Math.max(await tick(first), await tick(second))
  const checkpoint = (game: FrameLocator) =>
    game.locator('body').evaluate((_, after) => {
      const demo = window as unknown as {
        __automata: { online: { hashes(): { tick: number; hash: string }[] } }
      }
      return demo.__automata.online.hashes().find((entry) => entry.tick > after)
    }, after)
  await expect.poll(() => checkpoint(first), { timeout: 15_000 }).toBeDefined()
  const expected = await checkpoint(first)
  await expect.poll(() => checkpoint(second), { timeout: 15_000 }).toEqual(expected)
}

for (const [width, height] of sizes) {
  test.describe(`${width} × ${height}`, () => {
    test('Play online joins, resyncs and reconnects', async ({ page, browserName, context }) => {
      test.setTimeout(90_000)
      const trouble = watchForTrouble(page)
      const clipboard = browserName === 'chromium'
      if (clipboard) await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.setViewportSize({ width, height })
      await page.goto('/examples/play-online/')
      const first = page.frameLocator('.window-1 iframe')
      const second = page.frameLocator('.window-2 iframe')
      const controls = page.frameLocator('.online-controls iframe')
      await start(first)
      await button(first, /Make a room/).click()
      const code = await first.locator('.room h1').innerText()
      expect(code).toMatch(/^[A-HJ-NP-Z2-9]{4}$/)
      if (clipboard) await button(first, 'Copy').click()
      if (width < 1000) await page.locator('.online-tabs').getByText('Window 2').click()
      await start(second)
      await button(second, /Join a room/).click()
      await checkJoinPanel(second)
      if (clipboard) {
        await button(second, 'Paste').click()
      } else {
        for (const letter of code) await button(second, letter).click()
      }
      await expect(second.locator('.room h1')).toHaveText(code)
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
      await checkResync(first, second)

      // Clear the simulated lag before cutting the line. Otherwise the relay can time out
      // the remaining player while it waits for inputs from the disconnected one.
      const none = button(controls, 'None')
      await none.click()
      await expect(none).toHaveAttribute('aria-pressed', 'true')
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
