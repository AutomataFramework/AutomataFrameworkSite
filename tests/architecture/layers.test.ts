import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('page rendering is pure and browser, facts and waitlist imports stay separate', () => {
  const paths = globSync('src/{site,waitlist,facts}/**/*.ts').map((path) => path.replaceAll('\\', '/'))
  expect(paths).toContain('src/site/chrome.ts')
  for (const path of paths) {
    const source = readFileSync(path, 'utf8')
    if (path.startsWith('src/site/') && !path.includes('/client/'))
      expect(source, path).not.toMatch(/node:|\b(document|window)\b/)
    for (const [, target] of source.matchAll(/(?:from\s*|import\s*\(?\s*)['"]([^'"]+)/g)) {
      if (path.startsWith('src/site/')) expect(target).not.toContain('/waitlist/')
      else expect(target).not.toContain('/site/')
      if (path.includes('/client/')) expect(target).not.toMatch(/\/facts\/(?!search-index)/)
    }
  }
})
