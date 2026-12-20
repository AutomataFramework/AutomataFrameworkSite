import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { pages } from './pages.ts'

test('no new signup paths', () => {
  for (const { route, html } of pages) {
    expect(html).not.toContain('#join')
    if (!/^\/(privacy|waitlist)\//.test(route.path)) expect(html).not.toMatch(/waitlist/i)
  }
  for (const file of globSync('src/{styles/*.css,site/client/*.ts}'))
    if (!file.endsWith('waitlist-pages.css'))
      expect(readFileSync(file, 'utf8')).not.toMatch(/waitlist|#join/i)
})
