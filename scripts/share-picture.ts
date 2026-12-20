import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import snapshot from '../src/facts/facts.json' with { type: 'json' }
import { siteFacts } from '../src/facts/site-facts.ts'
import { ENGINES } from '../src/site/engines.ts'
import { sharePage, shareWords } from '../src/site/share.ts'

const facts = siteFacts(snapshot, ENGINES)
const style = readFileSync('dist/index.html', 'utf8').match(/href="([^"]+\.css)"/)?.[1]
if (!style) throw Error('Missing built stylesheet')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.route('**/*', (route) => {
    const { pathname, origin } = new URL(route.request().url())
    if (origin !== 'https://automataframework.com') return route.abort()
    if (pathname === '/share/')
      return route.fulfill({ contentType: 'text/html', body: sharePage(facts, style) })
    const path = `dist${pathname}`
    return existsSync(path) ? route.fulfill({ path }) : route.abort()
  })
  await page.goto('https://automataframework.com/share/')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((image) => image.decode()))
  })
  await page.screenshot({ path: 'public/share.png' })
  writeFileSync(
    'src/facts/share.json',
    execFileSync('biome', ['format', '--stdin-file-path', 'src/facts/share.json'], {
      input: JSON.stringify(shareWords(facts)),
    }),
  )
} finally {
  await browser.close()
}
