import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { namesHidden } from '../../scripts/check-commit-authors.ts'
import { plainText } from '../../src/site/llms.ts'
import { facts, pages } from './pages.ts'

test('public text contains no local paths, retired names or outside repositories', () => {
  const files = globSync('public/**/*', { exclude: ['**/*.png', '**/*.ico', 'public/examples'] })
  for (const text of [
    ...Object.values(plainText(facts)),
    ...pages.map((page) => page.html),
    ...files.map((path) =>
      readFileSync(path, 'utf8')
        .replace('github.com/googlefonts/zen-kakugothic', '')
        .replace('github.com/SorkinType/SplineSansMono', ''),
    ),
  ]) {
    expect(namesHidden(text)).toBe(false)
    expect(
      text.match(/\/Users\/|\/home\/|\b(?:DUEL|pixijs|effect)\b|github\.com\/(?!AutomataFramework\/)/i),
    ).toBeNull()
  }
})
