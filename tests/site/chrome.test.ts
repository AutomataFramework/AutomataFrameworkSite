import { expect, test } from 'vitest'
import { header, linkTo } from '../../src/site/chrome.ts'

test('only registered destinations appear in navigation', () => {
  for (const path of ['/docs/', '/proof/', '/agents/', '/api/']) expect(linkTo(path, 'Later')).toBe('')
  expect(header('start')).toContain('class="btn small" aria-current="page"')
})
