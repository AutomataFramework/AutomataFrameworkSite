import { expect, test } from 'vitest'
import { EXAMPLES } from '../../src/examples/list.ts'
import facts from '../../src/facts/facts.json'

test('the snapshot records public sources, real files and all live sizes', () => {
  for (const commit of [facts.sources.framework, facts.sources.examples])
    expect(commit).toMatch(/^[a-f0-9]{40}$/)
  expect(JSON.stringify(facts)).not.toMatch(/\/Users\/|\/home\/|\/private\/|\/tmp\/|[A-Z]:\\\\/)
  for (const { version, integrity } of Object.values(facts.sources.npm)) {
    expect(version).toMatch(/^\d+\./)
    expect(integrity).toMatch(/^sha512-/)
  }
  for (const example of EXAMPLES) {
    const game = facts.examplesInRepository.find((one) => one.slug === example.slug)
    expect(game?.size).toHaveLength(2)
    if (example.phoneFrame === 'picture') expect((game?.size[0] ?? 0) * 9).toBe((game?.size[1] ?? 0) * 16)
  }
  expect(facts.mcpTools).toContain('check_game')
  expect(facts.featureRows).toBeGreaterThan(0)
  expect(facts.yard.map((thing) => thing.id)).toContain('coin-2')
  expect(facts.skills3D.length).toBeGreaterThan(0)
  expect(facts.samples.map((sample) => sample.folder)).toEqual(['examples-3d', 'sample-3d'])
})
