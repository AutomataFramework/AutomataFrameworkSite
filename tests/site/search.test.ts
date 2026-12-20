import { expect, test } from 'vitest'
import { ROUTES } from '../../src/site/routes.ts'
import { matches, searchIndex } from '../../src/site/search.ts'

test('search matches every word in registry order and limits the choices', () => {
  const index = searchIndex(ROUTES)
  expect(matches(index, '')).toEqual(index.slice(0, 6))
  expect(matches(index, ' PLAY   replay ').map((result) => result.title)).toContain('replayPlay')
  expect(matches(index, 'replay').find((result) => result.kind === 'Doc')?.title).toBe('Determinism & Replay')
  expect(matches(index, '<img onerror=alert()>')).toEqual([])
  for (const result of index)
    expect(ROUTES.some((route) => route.path === result.path.split('#')[0])).toBe(true)
})
