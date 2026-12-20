import { expect } from '@playwright/test'
import facts from '../../src/facts/facts.json' with { type: 'json' }
import { test } from './page.ts'

test('Agents lists starter skills and tools and opens the short map', async ({ page }) => {
  await page.goto('/agents/')
  await expect(page.locator('.skills code')).toHaveText(facts.skills.map((skill) => skill.name))
  for (const tool of facts.mcpTools) await expect(page.locator('tbody')).toContainText(tool)
  await page.locator('main a[href="/llms.txt"]').click()
  await expect(page.locator('body')).toContainText('/docs/overview/')
})
