import { existsSync, globSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import { expect, test } from 'vitest'
import { GENERATED_TEXT } from '../../src/site/chrome.ts'
import { pages } from './pages.ts'

test('generated links resolve in a fresh build', async () => {
  const root = mkdtempSync(join(tmpdir(), 'site-links-'))
  const outDir = join(root, 'dist')
  try {
    await build({ logLevel: 'silent', build: { outDir } })
    expect(globSync('**/*.md', { cwd: outDir })).toEqual([])
    for (const path of GENERATED_TEXT) expect(existsSync(join(outDir, path)), path).toBe(true)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('every local link resolves to a page, file or anchor', () => {
  for (const { route, html } of pages)
    for (const [, href] of html.matchAll(/href="([^"]*)"/g)) {
      if (!href || href === '#') throw Error(`${route.path} has an empty link`)
      const url = new URL(href, `https://automataframework.com${route.path}`)
      if (url.origin !== 'https://automataframework.com') continue
      const target = pages.find((one) => one.route.path === url.pathname)
      if (url.hash) expect(target?.html, href).toContain(`id="${url.hash.slice(1)}"`)
      else
        expect(
          !!target ||
            (url.pathname.endsWith('.css') && existsSync(url.pathname.slice(1))) ||
            existsSync(`public${url.pathname}`) ||
            GENERATED_TEXT.has(url.pathname),
          href,
        ).toBe(true)
    }
})
