import { expect, test } from 'vitest'
import { pages } from './pages.ts'

test('every page has one complete share card', () => {
  for (const { html, route } of pages) {
    for (const tag of [
      '<title>',
      'name="description"',
      'og:type',
      'og:url',
      'og:title',
      'og:description',
      'og:image',
      'og:image:alt',
      'twitter:card',
    ]) {
      expect(
        html.split(tag.includes('=') || tag.startsWith('<') ? tag : `"${tag}"`),
        route.path + tag,
      ).toHaveLength(2)
    }
    expect(html).toContain(`content="https://automataframework.com${route.picture.address}"`)
    expect(html).toContain('summary_large_image')
  }
})
