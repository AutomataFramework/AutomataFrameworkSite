import { expect, test } from 'vitest'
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
  }
  const html = proof({ ...facts, packages: [extra, ...facts.packages] })
  expect(html.indexOf('extra-package')).toBeGreaterThan(html.indexOf('@automataframework/art'))
})
test('every page uses plain wording for the art package', () => {
  for (const { html } of pages) expect(html).not.toContain('DUEL')
})
