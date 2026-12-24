import { expect } from '@playwright/test'
import facts from '../../src/facts/facts.json' with { type: 'json' }
import { CREATE } from '../../src/site/starter.ts'
import { SIZES, test } from './page.ts'

test('five steps use real starter commands', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size)
    await page.goto('/start/')
    await expect(page.locator('.step')).toHaveCount(5)
    for (const [, name] of (await page.locator('main').innerText()).matchAll(/npm run (\w+)/g))
      expect(facts.commands).toContain(name)
    await expect(page.locator('main')).toContainText(CREATE)
  }
})
