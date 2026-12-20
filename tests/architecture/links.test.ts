import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { pages } from './pages.ts'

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
            url.pathname === '/version.txt',
          href,
        ).toBe(true)
    }
})
