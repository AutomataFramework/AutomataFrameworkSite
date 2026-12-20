import { expect, test } from 'vitest'
import words from '../../src/facts/share.json'
import { shareWords } from '../../src/site/share.ts'
import { facts } from '../architecture/pages.ts'

test('the checked-in picture has current words', () => {
  expect(words, 'run pnpm share:picture').toEqual(shareWords(facts))
})
