import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { ENGINES } from '../../src/site/engines.ts'
import { hashToken } from '../../src/waitlist/tokens.ts'
import { sqliteDb } from '../fixtures/sqlite-db.ts'

const seed = readFileSync('tests/fixtures/waitlist-seed.sql', 'utf8')
test('four fresh rows per engine have matching tokens after each seed', async () => {
  const { sqlite } = sqliteDb()
  sqlite.exec(seed)
  sqlite.exec(seed)
  expect(seed).not.toMatch(/\b\d{10,}\b/)
  expect(sqlite.prepare('SELECT * FROM signups').all()).toHaveLength(4 * ENGINES.length)
  for (const engine of ENGINES)
    for (const kind of ['confirm', 'expired', 'leave', 'one-click']) {
      const token = `${engine}-${kind}`
      const row = sqlite
        .prepare('SELECT *,unixepoch()*1000 AS now FROM signups WHERE email=?')
        .get(`${token}@example.test`)
      const waiting = ['confirm', 'expired'].includes(kind)
      expect(row?.status).toBe(waiting ? 'waiting' : 'joined')
      expect(row?.leave_hash).toBe(await hashToken(waiting ? `${token}-leave` : token))
      expect(row?.confirm_hash).toBe(waiting ? await hashToken(token) : null)
      if (waiting) expect(Number(row?.confirm_expires) > Number(row?.now)).toBe(kind === 'confirm')
    }
})
