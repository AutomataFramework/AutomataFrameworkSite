import { expect, test } from 'vitest'
import snapshot from '../../src/facts/facts.json' with { type: 'json' }
import { checkApi } from '../../src/site/api-list.ts'

test('each name is public at its entry point in both versions', () => {
  checkApi(snapshot)
})
test('a wrong entry point or unpublished name stops the build', () => {
  const facts = structuredClone(snapshot)
  const entry = facts.packages
    .find((item) => item.folder === 'shell')
    ?.entries.find((item) => item.path === './kit')
  if (!entry) throw Error('Missing shell kit')
  entry.published = entry.published.filter((name) => name !== 'getHost')
  expect(() => checkApi(facts)).toThrow(
    `@automataframework/shell/kit ${facts.sources.npm['@automataframework/shell'].version}`,
  )
  entry.atCommit = []
  expect(() => checkApi(facts)).toThrow(
    'The API page names "getHost", which @automataframework/shell/kit does not make public.',
  )
})
