// What every journey shares: the sizes it plays at, a stand-in for the examples, and a watch for anything the page
// reports going wrong.
import { test as base, type Page } from '@playwright/test'
import { EXAMPLES_HOST } from '../../src/examples/list.ts'

/**
 * Playwright's `test`, with the framed examples answered by a still stand-in page: the journeys check the site, not the
 * examples (each is checked in its own repo), and a game running in a frame would make every look different.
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
  { name: 'small phone', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'computer', width: 1440, height: 900 },
] as const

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
