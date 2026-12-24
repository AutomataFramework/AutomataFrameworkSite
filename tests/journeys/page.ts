// What every journey shares: the sizes it plays at, a stand-in for the examples, and a watch for anything the page
// reports going wrong.
import { test as base, type Page } from '@playwright/test'
import { EXAMPLES_HOST } from '../../src/examples/list.ts'

/**
 * Most journeys use a still stand-in for framed examples so the game does not change between looks.
 * The real Wide world journeys in examples.journey.ts unroute EXAMPLES_HOST to measure the running game's canvas.
 */
export const test: typeof base = base.extend<{ examplesStandIn: undefined }>({
  examplesStandIn: [
    async ({ page }, use) => {
      await page.route(`${EXAMPLES_HOST}/**`, (route) =>
        route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><title>An example</title><body style="margin:0;background:#1d2b53"></body>',
        }),
      )
      await use(undefined)
    },
    { auto: true },
  ],
})

/** Small phone, tablet and computer (the device matrix). */
export const SIZES = [
  { name: 'small phone', width: 360, height: 640 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'computer', width: 1280, height: 720 },
] as const

/** The other screens the pages must fit: a tall phone upright and sideways, a tablet both ways and a large computer. */
export const MORE_SIZES = [
  { name: 'small phone sideways', width: 640, height: 360 },
  { name: 'tall phone', width: 390, height: 844 },
  { name: 'tall phone sideways', width: 844, height: 390 },
  { name: 'large tablet', width: 834, height: 1194 },
  { name: 'large tablet sideways', width: 1194, height: 834 },
  { name: 'large computer', width: 1440, height: 900 },
] as const

/** The families whose files arrived. `document.fonts.check` answers yes for a font that no rule names. */
export const fontsLoaded = (page: Page): Promise<string[]> =>
  page.evaluate(async () => {
    await document.fonts.ready
    const loaded = [...document.fonts].filter((font) => font.status === 'loaded')
    return [...new Set(loaded.map((font) => font.family.replaceAll('"', '')))].sort()
  })

/**
 * Every console error and uncaught error from now on, as a list to check at the end. A file the safety header blocks
 * (a font, a style) shows up here as a console error. `expected` leaves out the one error a journey means to cause,
 * such as the 404 of a missing page.
 */
export function watchForTrouble(page: Page, expected: RegExp | null = null): () => string[] {
  const trouble: string[] = []
  page.on('console', (message) => {
    const text = message.text()
    if (message.type() !== 'error' || (expected?.test(text) ?? false) || leftMidDownload(text)) return
    trouble.push(text)
  })
  page.on('pageerror', (error) => trouble.push(error.message))
  return () => trouble
}

/**
 * Firefox logs a font it was still fetching when the page was left as a failed download, with status 2152398850
 * (NS_BINDING_ABORTED: the person went on before it arrived). That is the journey moving fast, not a broken page. A font
 * that is missing, or that the safety header blocks, fails with another status and is still caught.
 */
const leftMidDownload = (text: string): boolean =>
  text.includes('downloadable font: download failed') && text.includes('status=2152398850')

/** The colour of a thing's words and of the ground behind it, as the browser drew them. */
export async function colours(page: Page, selector: string): Promise<{ words: string; ground: string }> {
  return page
    .locator(selector)
    .first()
    .evaluate((element) => {
      let ground = 'rgba(0, 0, 0, 0)'
      for (let at: Element | null = element; at !== null; at = at.parentElement) {
        const colour = getComputedStyle(at).backgroundColor
        if (colour !== 'rgba(0, 0, 0, 0)' && colour !== 'transparent') {
          ground = colour
          break
        }
      }
      return { words: getComputedStyle(element).color, ground }
    })
}
