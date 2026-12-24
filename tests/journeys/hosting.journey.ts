// What the host sends around the pages: the safety headers on every page, the licence notices as plain text, and the
// build's commit, which a deploy waits for. `wrangler pages dev` serves dist/ the way Cloudflare Pages does.
import { expect, test } from '@playwright/test'
import { EXAMPLES, EXAMPLES_HOST } from '../../src/examples/list.ts'

// One policy on every page, so no host has to take one off to put another on (Cloudflare's edge sent both on `/` when
// a rule tried). Frames come only from the examples' one address, the only thing any page frames.
const POLICY = `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src ${EXAMPLES_HOST}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`

test('every page is sent with its safety headers, each once', async ({ request }) => {
  const pages = [
    '/',
    ...EXAMPLES.map((example) => `/examples/${example.slug}/`),
    '/no-such-page',
    '/privacy/',
    '/start/',
    '/examples/',
    '/studio/',
    '/architecture/',
    '/showcase/',
    '/proof/',
    '/api/',
    '/agents/',
    '/docs/',
    '/docs/overview/',
    '/llms.txt',
    '/llms-full.txt',
    '/share.png',
    '/licences.txt',
  ]
  for (const address of pages) {
    const response = await request.get(address)
    const headers = response.headers()
    expect(headers['x-content-type-options'], address).toBe('nosniff')
    expect(headers['referrer-policy'], address).toBe('strict-origin-when-cross-origin')
    const policies = response
      .headersArray()
      .filter((header) => header.name.toLowerCase() === 'content-security-policy')
    expect(
      policies.map((header) => header.value),
      address,
    ).toEqual([POLICY])
  }
})

// The fonts' licences ask that their notice travel with every copy.
test('the licence notices of both fonts are served as plain text', async ({ request }) => {
  const response = await request.get('/licences.txt')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type'] ?? '').toContain('text/plain')
  const text = await response.text()
  for (const notice of [
    'Copyright 2022 The Zen Project Authors',
    'Copyright 2022 The Spline Sans Mono Project Authors',
    'SIL OPEN FONT LICENSE Version 1.1',
  ])
    expect(text, notice).toContain(notice)
})

test('the build says which commit it was made from', async ({ request }) => {
  const response = await request.get('/version.txt')
  expect(response.status()).toBe(200)
  expect((await response.text()).trim()).toMatch(/^([0-9a-f]{40}|local)$/)
})
test('llms.txt and llms-full.txt are plain text and link only to pages that are there', async ({
  request,
}) => {
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/plain')
    const text = await response.text()
    expect(text).not.toContain('Soon')
    expect(text).toContain('/docs/overview/')
    // What a command prints is not a link.
    const addresses = text.replace(/```[\s\S]*?```/g, '').match(/https?:\/\/[^\s)]+/g) ?? []
    expect(addresses.length).toBeGreaterThan(0)
    for (const address of addresses) {
      const url = new URL(address)
      expect(url.origin).toBe('https://automataframework.com')
      const target = await request.get(url.pathname, { maxRedirects: 0 })
      expect(target.status(), address).toBe(200)
      if (url.hash) expect(await target.text()).toContain(`id="${url.hash.slice(1)}"`)
    }
  }
})
