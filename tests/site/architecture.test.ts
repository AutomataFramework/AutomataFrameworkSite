import { expect, test } from 'vitest'
import { architecture, LAYERS } from '../../src/site/pages/architecture.ts'
import { DECISIONS } from '../../src/site/pages/decisions.ts'
import { tools } from '../../src/site/pages/tools.ts'
import { facts } from '../architecture/pages.ts'

const html = architecture(facts)
const inside = '@automataframework/'

test('every package sits in one row, above everything it imports', () => {
  const rowOf = new Map(LAYERS.flatMap(({ folders }, row) => folders.map((folder) => [folder, row] as const)))
  const all = [...facts.packages, ...facts.samples]
  expect([...rowOf.keys()].toSorted()).toEqual(all.map((one) => one.folder).toSorted())
  expect(LAYERS[0]?.folders).toContain('art')
  for (const { folder, uses } of all)
    for (const name of Object.keys(uses).filter((one) => one.startsWith(inside)))
      expect(rowOf.get(name.slice(inside.length)), `${folder} imports ${name}`).toBeLessThan(
        rowOf.get(folder) ?? -1,
      )
})

test('the shipped pins are the ones the packages use, and name every outside library', () => {
  const shipped = html.match(/Shipped today[\s\S]*?<\/article>/)?.[0] ?? ''
  const pins = new Map(
    [...shipped.matchAll(/([@\w./-]+) <b>([^<]+)<\/b>/g)].map(([, name, pin]) => [name, pin]),
  )
  const used = facts.packages.flatMap(({ uses }) =>
    Object.entries(uses).filter(([name]) => !name.startsWith(inside)),
  )
  expect([...pins.keys()].toSorted()).toEqual([...new Set(used.map(([name]) => name))].toSorted())
  for (const [name, version] of used) expect(pins.get(name), name).toBe(version)
  expect(facts.packages.filter(({ uses }) => 'zod' in uses)).toHaveLength(10)
})

test('a library that a package stops using fails the build', () => {
  const packages = facts.packages.map((one) => (one.folder === 'core' ? { ...one, uses: {} } : one))
  expect(() => architecture({ ...facts, packages })).toThrow(/no longer uses koota/)
})

test('planned work is never shown as shipped', () => {
  const adopted = html.match(/Adopted and pinned[\s\S]*?<\/article>/)?.[0] ?? ''
  for (const pin of [
    'three <b>0.188.0',
    'three-mesh-bvh <b>0.10.1',
    'navcat <b>0.5.0',
    'math <b>0.2.0',
    'fflate <b>0.8.4',
    'meshoptimizer <b>1.3.0',
  ])
    expect(adopted).toContain(pin)
  expect(adopted).toContain('None is installed yet.')
  const spike = html.match(/id="spike"[\s\S]*?<\/article>/)?.[0] ?? ''
  expect(spike).toContain('Spike (M4B.2)')
  expect(spike).toContain('It is not adopted.')
})

test('six decisions each name what they cost, and every command has its tool', () => {
  expect(DECISIONS).toHaveLength(6)
  expect(html.match(/<dt>Trade-off<\/dt><dd>./g)).toHaveLength(6)
  expect(tools.map(({ tool }) => tool).toSorted()).toEqual(facts.mcpTools.toSorted())
  for (const { command, tool } of tools) expect(html).toContain(`<td>${command}</td><td>${tool}</td>`)
})

test('the credits thank Afterlight and Blood Lang', () => {
  const credits = html.match(/id="credits"[\s\S]*/)?.[0] ?? ''
  expect(credits).toContain("Thomas Ricouard's <i>Afterlight</i>")
  expect(credits).toContain('Blood Lang')
})
