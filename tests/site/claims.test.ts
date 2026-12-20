import { expect, test } from 'vitest'
import { CLAIMS, checkClaims } from '../../src/facts/claims.ts'
import { facts } from '../architecture/pages.ts'

test('seven claims hold and two remain in progress', () => {
  checkClaims(facts)
  expect(CLAIMS).toHaveLength(9)
  expect(CLAIMS.filter((one) => one.state === 'works')).toHaveLength(7)
})
