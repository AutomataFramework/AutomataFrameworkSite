import { expect } from '@playwright/test'
import facts from '../../src/facts/facts.json' with { type: 'json' }
import { test } from './page.ts'

test('How AI Uses It shows one checked change, lists every tool and opens the short map', async ({
  page,
}) => {
  await page.goto('/agents/')
  await expect(page.locator('.session .pane-1')).toContainText('check_game {}')
  await page.getByText('The same thing by hand', { exact: true }).click()
  await expect(page.locator('.session .pane-1')).toBeHidden()
  await expect(page.locator('.session .pane-2')).toContainText('npm run check')
  await expect(page.locator('.loop > li')).toHaveCount(4)
  for (const tool of facts.mcpTools) await expect(page.locator('#kit pre')).toContainText(tool)
  await page.locator('main a[href="/llms.txt"]').click()
  await expect(page.locator('body')).toContainText('/docs/overview/')
})
