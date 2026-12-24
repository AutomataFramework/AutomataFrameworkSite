import { expect } from '@playwright/test'
import facts from '../../src/facts/facts.json' with { type: 'json' }
import { SIZES, test } from './page.ts'

test("How it's built shows the pins, the layers, six decisions, both front doors and the credits", async ({
  page,
}) => {
  for (const size of SIZES) {
    await page.setViewportSize(size)
    await page.goto('/architecture/')
    await expect(page.locator('#stack .tile h3')).toHaveText([
      'Shipped today',
      'Adopted and pinned',
      'Spike (M4B.2)',
    ])
    const koota = facts.packages.find((one) => one.folder === 'core')?.uses.koota
    await expect(page.locator('#stack .tile').first()).toContainText(`koota ${koota}`)
    const layers = page.locator('.layers > li')
    await expect(layers.locator('.level')).toHaveText(['Layer 0', 'Layer 1', 'Layer 2', 'Layer 3', 'On top'])
    await expect(layers.first().getByText('art', { exact: true })).toBeVisible()
    await expect(page.locator('.adr h3')).toHaveCount(6)
    await expect(page.locator('#interface tbody tr')).toHaveCount(facts.mcpTools.length)
    await expect(page.locator('#credits')).toContainText('Afterlight')
    await expect(page.locator('#credits')).toContainText('Blood Lang')
  }
})
