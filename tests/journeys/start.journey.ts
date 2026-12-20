import { expect } from '@playwright/test'
import facts from '../../src/facts/facts.json' with { type: 'json' }
import { SIZES, test } from './page.ts'

test('four steps use real starter commands', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size)
    await page.goto('/start/')
    await expect(page.locator('.step')).toHaveCount(4)
    for (const [, name] of (await page.locator('main').innerText()).matchAll(/npm run (\w+)/g))
      expect(facts.commands).toContain(name)
    await expect(page.locator('main')).toContainText('npm create automata my-game')
  }
})
