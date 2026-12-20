import { expect } from '@playwright/test'
import snapshot from '../../src/facts/facts.json' with { type: 'json' }
import { siteFacts } from '../../src/facts/site-facts.ts'
import { ENGINES } from '../../src/site/engines.ts'
import { SIZES, test } from './page.ts'

test("the proof page shows each fact with where it is read from, and the toolkit's commit", async ({
  page,
}) => {
  const facts = siteFacts(snapshot, ENGINES)
  await page.goto('/')
  await expect(page.locator('.numbers dt')).toHaveText([
    `${facts.liveSlugs.length} examples`,
    `${facts.languages.length} languages`,
    `${new Set([...facts.frameworkEngines, 'Firefox']).size} places`,
    'MIT',
  ])
  await page.locator('main a[href="/proof/"]').first().click()
  await expect(page.locator('.commit')).toHaveAttribute(
    'href',
    `https://github.com/AutomataFramework/AutomataFramework/commit/${facts.sources.framework}`,
  )
  await expect(page.locator('.value')).toHaveText([
    String(facts.liveSlugs.length),
    String(facts.upcoming.length),
    `${facts.languages.length} (${facts.languages.join(', ')})`,
    String(facts.packages.length),
    String(facts.extensions.length),
    `${facts.featureRows} in ${facts.featureGroups} groups`,
    String(facts.commands.length),
    String(facts.skills.length),
    facts.frameworkEngines.join(', '),
    'Chromium, WebKit, Firefox',
  ])
  await expect(page.locator('tbody td:last-child')).toHaveText([
    'The site’s list of examples',
    'The examples repository',
    'The shell’s message files',
    'The toolkit’s packages folder',
    'The extensions package’s entry points',
    'The feature map, one test named per row',
    'The starter’s scripts',
    'The starter’s skills folder',
    'The toolkit’s test settings',
    'This site’s test settings',
  ])
  await page.setViewportSize(SIZES[0])
  const table = page.locator('.panel.scroll')
  await expect(table).toHaveClass(/more-right/)
  await table.evaluate((node) => (node.scrollLeft = node.scrollWidth))
  await expect(table).not.toHaveClass(/more-right/)
  await expect(page.locator('#inside h2')).toContainText(`${facts.packages.length} packages`)
})
test('every “Works today” on the home page names a proof that the proof page says holds', async ({
  page,
}) => {
  await page.goto('/')
  const proofs = await page
    .locator('.claim .works')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-proof')))
  expect(proofs.length).toBeGreaterThan(0)
  await page.goto('/proof/')
  await expect(page.locator('.ledger li:has(.works) code')).toHaveText(proofs.map(String))
  await expect(page.locator('.ledger .works')).toHaveText(proofs.map(() => 'Holds'))
})
