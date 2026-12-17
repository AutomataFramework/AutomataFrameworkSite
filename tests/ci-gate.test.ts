import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
const gate = ci.split('\n  gate:\n')[1]
const script = gate?.match(/GATE: \|\n([\s\S]*?)\n +APPLIES:/)?.[1]
const applies = gate?.match(/APPLIES: >-\n +(.+)/)?.[1]
if (!script || !applies) throw new Error('Missing gate script or applicability map')

// Supply the three Actions expressions used by the workflow and execute its actual gate.
const passes = (event: string, docs: boolean, jobs: Record<string, string>) => {
  const results = Object.fromEntries(Object.entries(jobs).map(([job, result]) => [job, { result }]))
  const map = applies
    .replaceAll(/\$\{\{\s*github\.event_name != 'push'\s*\}\}/g, String(event !== 'push'))
    .replaceAll(/\$\{\{\s*needs\.plan\.outputs\.docs == 'true'\s*\}\}/g, String(docs))
    .replaceAll(/\$\{\{\s*needs\.plan\.outputs\.docs != 'true'\s*\}\}/g, String(!docs))
  return (
    spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      env: { RESULTS: JSON.stringify(results), APPLIES: map },
    }).status === 0
  )
}

const code = {
  plan: 'success',
  'commit-authors': 'success',
  docs: 'skipped',
  check: 'success',
  build: 'success',
  journeys: 'success',
}

test('the merge queue rejects missing, skipped, failed and unknown checks', () => {
  expect(passes('merge_group', false, code)).toBe(true)
  const { journeys, ...missing } = code
  expect(passes('merge_group', false, missing)).toBe(false)
  expect(passes('merge_group', false, { ...code, build: 'skipped' })).toBe(false)
  expect(passes('merge_group', false, { ...code, check: 'failure' })).toBe(false)
  expect(passes('merge_group', false, { ...code, extra: 'success' })).toBe(false)
})

test('docs-only pull requests still require metadata checks, pushes skip them', () => {
  const docs = { ...code, docs: 'success', check: 'skipped', build: 'skipped', journeys: 'skipped' }
  expect(passes('pull_request', true, docs)).toBe(true)
  expect(passes('pull_request', true, { ...docs, 'commit-authors': 'skipped' })).toBe(false)
  expect(passes('push', false, { ...code, 'commit-authors': 'skipped' })).toBe(true)
})
