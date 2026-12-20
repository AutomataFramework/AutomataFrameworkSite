import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { guides } from '../../src/site/docs/guides.ts'
import { plainText } from '../../src/site/llms.ts'
import { ROUTES } from '../../src/site/routes.ts'
import { searchIndex } from '../../src/site/search.ts'
import { facts } from './pages.ts'

test('only written guides have a shell, route, search result and text entries', () => {
  const index = searchIndex(ROUTES)
  const files = Object.values(plainText(facts))
  for (const guide of guides) {
    const path = `/docs/${guide.slug}/`
    const live = guide.state === 'written'
    expect('body' in guide).toBe(live)
    expect(existsSync(`.${path}index.html`)).toBe(live)
    expect(ROUTES.some((route) => route.path === path)).toBe(live)
    expect(index.some((item) => item.path === path || item.title === guide.title)).toBe(live)
    for (const file of files) {
      expect(file.includes(path)).toBe(live)
      expect(file.includes(guide.title)).toBe(live)
    }
  }
})
