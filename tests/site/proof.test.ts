import { expect, test } from 'vitest'
import { CLAIMS } from '../../src/facts/claims.ts'
import { proof } from '../../src/site/pages/proof.ts'
import { facts, pages } from '../architecture/pages.ts'

test('the package cards and licences follow the snapshot', () => {
  const html = proof(facts)
  for (const item of facts.packages) {
    expect(html).toContain(item.name)
    expect(html).toContain(item.license)
  }
})
test('new packages follow the known ones', () => {
  const extra = {
    folder: 'extra',
    name: 'extra-package',
    license: 'MIT',
    description: 'Extra',
    bin: [],
    entries: [],
    uses: {},
  }
  const html = proof({ ...facts, packages: [extra, ...facts.packages] })
  expect(html.indexOf('extra-package')).toBeGreaterThan(html.indexOf('@automataframework/art'))
})
test('every page uses plain wording for the art package', () => {
  for (const { html } of pages) expect(html).not.toContain('DUEL')
})
test('the ledger stamps only the claims that name a proof', () => {
  const rows =
    proof(facts)
      .match(/<ol class="ledger">.*?<\/ol>/s)?.[0]
      .split('<li>')
      .slice(1) ?? []
  expect(rows).toHaveLength(CLAIMS.length)
  for (const [at, claim] of CLAIMS.entries()) {
    const row = rows[at] ?? ''
    expect(row).toContain(`<h3>${claim.title}</h3>`)
    if (claim.state === 'works') expect(row).toContain(`Proof: <code>${claim.proof}</code>`)
    expect(row.includes('>Holds<')).toBe(claim.state === 'works')
    expect(row.includes('>Being built<')).toBe(claim.state === 'building')
  }
})
