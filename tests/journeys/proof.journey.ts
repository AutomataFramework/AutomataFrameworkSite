import { expect } from '@playwright/test'
import { CLAIMS } from '../../src/facts/claims.ts'
import snapshot from '../../src/facts/facts.json' with { type: 'json' }
import { siteFacts } from '../../src/facts/site-facts.ts'
import { ENGINES } from '../../src/site/engines.ts'
import { SIZES, test } from './page.ts'

test("the proof page shows each fact with where it is read from, and the toolkit's commit", async ({
  page,
}) => {
  const facts = siteFacts(snapshot, ENGINES)
  await page.goto('/architecture/')
  await page.locator('footer a[href="/proof/"]').click()
  await expect(page.locator('main .head a').first()).toHaveAttribute(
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
    'The site’s list of demos',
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
  await expect(page.locator('#inside li')).toHaveCount(facts.packages.length)
})
test('the proof page stamps the claims that name a proof, and no others', async ({ page }) => {
  await page.goto('/proof/')
  const claims = page.locator('.ledger > li')
  await expect(claims).toHaveCount(CLAIMS.length)
  for (const [at, claim] of CLAIMS.entries()) {
    const works = claim.state === 'works'
    await expect(claims.nth(at).locator('h3')).toHaveText(claim.title)
    await expect(claims.nth(at).locator('.stamp')).toHaveText(works ? 'Holds' : 'Being built')
    await expect(claims.nth(at).locator('code')).toHaveText(works ? [claim.proof] : [])
  }
})
