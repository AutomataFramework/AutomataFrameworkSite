import { expect, test } from 'vitest'
import snapshot from '../../src/facts/facts.json' with { type: 'json' }
import { siteFacts } from '../../src/facts/site-facts.ts'
import { API } from '../../src/site/api-list.ts'
import { ENGINES } from '../../src/site/engines.ts'
import { plainText } from '../../src/site/llms.ts'

test('the map and full reference cover the same live packages and no unwritten guides', () => {
  const files = plainText(siteFacts(snapshot, ENGINES))
  const full = files['llms-full.txt']
  expect(full.startsWith(files['llms.txt'])).toBe(true)
  expect(full).not.toMatch(/Soon|DUEL/)
  for (const path of ['/docs/', '/docs/overview/', '/agents/', '/examples/', '/architecture/'])
    expect(files['llms.txt']).toContain(path)
  for (const group of API) {
    expect(files['llms.txt']).toContain(`/api/#${group.folder}`)
    for (const entry of group.entries) expect(full).toContain(`\`${entry.name}\`: ${entry.line}`)
  }
})
