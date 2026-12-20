import { expect } from '@playwright/test'
import { ROUTES } from '../../src/site/routes.ts'
import { test } from './page.ts'

test('the share picture is 1200 by 630 and each page names one picture', async ({ request }) => {
  const picture = await request.get('/share.png')
  expect(picture.headers()['content-type']).toContain('image/png')
  const bytes = await picture.body()
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630])
  for (const route of ROUTES) {
    const response = await request.get(route.path === '/404.html' ? '/missing' : route.path)
    const tags = [...(await response.text()).matchAll(/property="og:image" content="([^"]+)"/g)]
    expect(tags, route.path).toHaveLength(1)
    expect(tags[0]?.[1]).toBe(`https://automataframework.com${route.picture.address}`)
    expect((await request.get(route.picture.address)).status()).toBe(200)
  }
})
