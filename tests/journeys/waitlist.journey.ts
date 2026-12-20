import { readdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { expect, test } from '@playwright/test'
import { PRIVATE, SAFETY } from '../../src/waitlist/headers.ts'

const DATABASES = new URL('../../.wrangler/journeys/v3/d1/miniflare-D1DatabaseObject/', import.meta.url)
function rowOf(address: string): { editor: string; status: string } | undefined {
  for (const name of readdirSync(DATABASES).filter(
    (file) => file.endsWith('.sqlite') && file !== 'metadata.sqlite',
  )) {
    const db = new DatabaseSync(new URL(name, DATABASES), { readOnly: true })
    try {
      const row = db.prepare('SELECT editor, status FROM signups WHERE email = ?').get(address)
      if (row !== undefined) return { editor: String(row.editor), status: String(row.status) }
    } catch {
      // Not the waitlist's database.
    } finally {
      db.close()
    }
  }
  return undefined
}
test('privacy explains how to leave and that sign-ups have stopped', async ({ page }) => {
  await page.goto('/privacy/')
  await expect(page.getByText(/We no longer take new sign-ups/)).toBeVisible()
  await expect(page.locator('main h2')).toHaveText([
    'Who we are',
    'What we keep',
    'Why',
    'Where',
    'How long',
    'What we never do',
    'How to leave',
  ])
})
test.describe('local seed', () => {
  test.skip(!!process.env.BASE_URL, 'Only the local database contains test addresses')
  test('a confirm link still confirms, and an old one says it expired', async ({ page, browserName }) => {
    const token = `${browserName}-confirm`
    await page.goto(`/waitlist/confirm/?t=${token}`)
    await page.getByRole('button', { name: 'Yes, add me' }).click()
    await expect(page).toHaveURL(/joined\/$/)
    expect(rowOf(`${token}@example.test`)?.status).toBe('joined')
    await page.goto(`/waitlist/confirm/?t=${browserName}-expired`)
    await expect(page.locator('h1')).toHaveText('This link has expired.')
  })
  test('a leave link removes the address', async ({ page, browserName }) => {
    const token = `${browserName}-leave`
    await page.goto(`/waitlist/leave/?t=${token}`)
    expect(rowOf(`${token}@example.test`)?.status).toBe('joined')
    await page.getByRole('button', { name: 'Take me off the list' }).click()
    await expect(page).toHaveURL(/left\/$/)
    expect(rowOf(`${token}@example.test`)).toBeUndefined()
  })
  test('one-click unsubscribe removes the address', async ({ request, browserName }) => {
    const token = `${browserName}-one-click`
    expect(rowOf(`${token}@example.test`)?.status).toBe('joined')
    const response = await request.post(`/api/waitlist/leave?t=${token}`, {
      form: { 'List-Unsubscribe': 'One-Click' },
      maxRedirects: 0,
    })
    expect(response.status()).toBe(303)
    expect(rowOf(`${token}@example.test`)).toBeUndefined()
  })
  test('the kept pages and redirects protect tokens', async ({ request }) => {
    for (const path of ['confirm', 'leave', 'joined', 'left', 'link-expired']) {
      const response = await request.get(`/waitlist/${path}/`, { maxRedirects: 0 })
      for (const [name, value] of Object.entries({ ...SAFETY, ...PRIVATE }))
        expect(response.headers()[name.toLowerCase()]).toBe(value)
    }
    expect([404, 405]).toContain((await request.post('/api/waitlist')).status())
  })
})
