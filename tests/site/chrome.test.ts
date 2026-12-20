import { expect, test } from 'vitest'
import { footer, header, linkTo } from '../../src/site/chrome.ts'

test('only registered destinations appear in navigation', () => {
  for (const path of ['/unregistered/']) expect(linkTo(path, 'Later')).toBe('')
  for (const path of ['/api/', '/proof/', '/agents/', '/docs/'])
    expect(header(null)).toContain(`href="${path}"`)
  expect(header('start')).toContain('class="btn small" aria-current="page"')
})

test('footer headings appear only above available links', () => {
  const html = footer()
  expect(html).toContain('<h3>Read</h3>')
  expect(html).toContain('href="/llms.txt"')
  expect(html).toContain('<h3>Make</h3>')
  expect(html).not.toMatch(/<h3>[^<]+<\/h3>\s*<\/div>/)
})
