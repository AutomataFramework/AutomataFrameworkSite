import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { pages } from './pages.ts'

test('no new signup paths', () => {
  for (const { route, html } of pages) {
    expect(html).not.toContain('#join')
    if (/^\/(privacy|waitlist)\//.test(route.path)) continue
    // Only Studio's closed list may be named, and nothing outside the kept pages may send a form anywhere.
    const named = [...html.matchAll(/href="([^"]*waitlist[^"]*)"/gi)].map(([, to]) => to)
    expect(named.filter((to) => to !== '/studio/#waitlist' && to !== '#waitlist')).toEqual([])
    expect(html, route.path).not.toMatch(/\baction=|\bformaction=|\/api\/waitlist/i)
    const words = html.replaceAll(/href="[^"]*"/g, '').replace('>Studio waitlist<', '')
    if (route.path !== '/studio/') expect(words, route.path).not.toMatch(/waitlist/i)
  }
  for (const file of globSync('src/{styles/*.css,site/client/*.ts,site/client/art/*.ts}'))
    expect(readFileSync(file, 'utf8')).not.toMatch(/waitlist|#join/i)
})
