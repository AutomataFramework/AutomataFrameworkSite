import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { canConfirm, cleanUp, confirm, leave } from '../../src/waitlist/store.ts'
import { sqliteDb } from '../fixtures/sqlite-db.ts'

function setup() {
  const db = sqliteDb()
  db.sqlite.exec(readFileSync('tests/fixtures/waitlist-seed.sql', 'utf8'))
  const now = Number(db.sqlite.prepare('SELECT unixepoch()*1000 AS now').get()?.now)
  return { db, now }
}
test('only a fresh, unused confirmation works, then leaving deletes the row once', async () => {
  const { db, now } = setup()
  for (const token of ['unknown', 'chromium-expired']) {
    expect(await canConfirm(db, now, token)).toBe(false)
    expect(await confirm(db, now, token)).toBe(false)
  }
  const token = 'chromium-confirm'
  expect(await canConfirm(db, now, token)).toBe(true)
  expect(await confirm(db, now, token)).toBe(true)
  expect(await confirm(db, now, token)).toBe(false)
  const row = () => db.sqlite.prepare('SELECT * FROM signups WHERE email=?').get(`${token}@example.test`)
  expect(row()).toMatchObject({ status: 'joined', joined_at: now, confirm_hash: null, confirm_expires: null })
  await leave(db, 'unknown')
  expect(row()).toBeDefined()
  await leave(db, `${token}-leave`)
  await leave(db, `${token}-leave`)
  expect(row()).toBeUndefined()
})
test('cleanup retains joined addresses and removes old counters and unconfirmed addresses', async () => {
  const { db, now } = setup()
  db.sqlite.exec(
    "INSERT INTO sends VALUES ('2000-01-01',1); INSERT INTO senders VALUES ('2000-01-01','key',1)",
  )
  await cleanUp(db, now)
  expect(db.sqlite.prepare('SELECT * FROM signups').all()).toHaveLength(12)
  await cleanUp(db, now + 8 * 86400000)
  expect(db.sqlite.prepare('SELECT * FROM signups').all()).toHaveLength(6)
  for (const table of ['senders', 'sends'])
    expect(db.sqlite.prepare(`SELECT * FROM ${table}`).all()).toHaveLength(0)
})
