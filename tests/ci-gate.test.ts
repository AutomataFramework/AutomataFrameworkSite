import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
const metadata = readFileSync('.github/workflows/commit-authors.yml', 'utf8')

test('edits check trusted PR metadata separately and cannot replace a test result', () => {
  expect(ci.split('permissions:')[0]).toContain('types: [opened, synchronize, reopened]')
  expect(ci).toContain('branches: [main]')
  expect(ci).not.toMatch(/merge_group|draft|ready_for_review|labeled|edited|continue-on-error/)
  expect(metadata).toContain('types: [opened, reopened, synchronize, edited]')
  expect(metadata).toMatch(/ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/)
  expect(metadata).toContain('run: node scripts/check-commit-authors.ts')
  expect(metadata).toContain('group: commit-authors-')
  expect(ci).toContain('group: ci-')
})

test('one install and build per event, all local journeys only on main', () => {
  expect(ci).toContain("pull-request:\n    if: github.event_name == 'pull_request'")
  expect(ci).toContain("main:\n    if: github.event_name == 'push'")
  expect(ci).toContain('steps: &checks')
  expect(ci).toContain('steps: *checks')
  expect([...ci.matchAll(/- run: (pnpm .+)/g)].map((match) => match[1])).toEqual([
    'pnpm install --frozen-lockfile',
    'pnpm lint',
    'pnpm typecheck',
    'pnpm knip',
    'pnpm test:node',
    'pnpm build',
  ])
  expect(ci.match(/pnpm test:journeys/g)).toHaveLength(1)
  expect(ci).toContain(
    "if: github.event_name == 'push'\n        run: env -u BASE_URL -u EXPECT_SITE pnpm test:journeys --project chromium --project webkit --project firefox\n",
  )
})

test('gate rejects missing, cancelled, failed and unexpected suite results', () => {
  expect(ci).toContain('needs: [pull-request, main]\n    if: always()')
  const script = ci.split('        run: |\n').at(-1)
  if (!script) throw new Error('Missing gate script')
  const results = ['success', 'failure', 'cancelled', 'skipped', '']
  for (const EVENT of ['pull_request', 'push', 'unknown']) {
    for (const PULL_REQUEST of results) {
      for (const MAIN of results) {
        const env = { EVENT, PULL_REQUEST, MAIN }
        const pass =
          (EVENT === 'push' && MAIN === 'success' && PULL_REQUEST === 'skipped') ||
          (EVENT === 'pull_request' && PULL_REQUEST === 'success' && MAIN === 'skipped')
        expect(spawnSync('bash', ['-e', '-c', script], { env }).status, JSON.stringify(env)).toBe(
          pass ? 0 : 1,
        )
      }
    }
  }
})
