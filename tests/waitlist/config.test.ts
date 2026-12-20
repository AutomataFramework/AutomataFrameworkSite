// The two wrangler.toml files, read as text: the mailer has no address of its own, and both use the same database.
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const read = (path: string): string => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const site = read('wrangler.toml')
const mailer = read('mailer/wrangler.toml')
const value = (toml: string, key: string): string[] =>
  [...toml.matchAll(new RegExp(`^${key} = "([^"]*)"$`, 'gm'))].map((match) => match[1] ?? '')

test('the cleanup worker has no public or service endpoint', () => {
  expect(mailer).toMatch(/^workers_dev = false$/m)
  expect(mailer).toMatch(/^preview_urls = false$/m)
  expect(mailer).not.toMatch(/^routes?\s*=/m)
  expect(mailer).not.toMatch(/^\[\[routes\]\]/m)
  expect(value(site, 'service')).toEqual([])
  expect(mailer).not.toContain('send_email')
})

test('the clean-up runs just after each UTC midnight', () => {
  expect(mailer).toContain('crons = ["5 0 * * *"]')
})

test('the site and the mailer use the same database, and the mailer holds no secret', () => {
  expect(value(mailer, 'database_name')).toEqual(value(site, 'database_name'))
  expect(value(mailer, 'database_id')).toEqual(value(site, 'database_id'))
  expect(mailer).not.toContain('WAITLIST_SECRET')
})
