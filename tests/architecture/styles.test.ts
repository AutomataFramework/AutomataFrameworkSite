import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('one stylesheet per part under the line budget', () => {
  expect(
    readFileSync('src/styles.css', 'utf8')
      .replace(/^@import .*;$/gm, '')
      .trim(),
  ).toBe('')
  for (const file of globSync('src/styles/*.css'))
    expect(readFileSync(file, 'utf8').trim().split('\n').length, file).toBeLessThanOrEqual(400)
})
