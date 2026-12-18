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

const site = readFileSync('.github/workflows/site.yml', 'utf8')
const deploy = site.split('\n  deploy:\n')[1]?.split('\n  live:\n')[0] ?? ''

test('live deployments are manual, restricted to main and never cancelled by a new run', () => {
  expect(site.split('\non:\n')[1]?.split('\npermissions:')[0]?.trim()).toBe('workflow_dispatch:')
  expect(deploy).toContain("    if: github.ref == 'refs/heads/main'\n")
  expect(site).toMatch(/^concurrency:\n {2}group: .+\n {2}cancel-in-progress: false$/m)
  expect(deploy).toMatch(/^ {4}concurrency:\n {6}group: .+\n {6}cancel-in-progress: false$/m)
})

test('site actions use full commit pins and checkouts leave no credentials', () => {
  const actions = site.split(/\n +(?:- )?uses: /).slice(1)
  const checkouts = actions.filter((action) => action.startsWith('actions/checkout@'))
  expect(checkouts).toHaveLength(3)
  for (const action of actions) expect(action).toMatch(/^\S+@[a-f0-9]{40}(?:\s|$)/)
  for (const checkout of checkouts) {
    expect(checkout).toMatch(/^[^\n]+\n +with:\n +persist-credentials: false$/m)
  }
})

test('deploy requires successful main push CI for the exact commit before any Wrangler command', () => {
  expect(deploy).toContain('actions: read')
  const steps = deploy.split('\n      - ')
  const download = steps.findIndex((step) => step.startsWith('uses: actions/download-artifact@'))
  expect(download).toBeGreaterThan(0)
  const gate = steps[download + 1] ?? ''
  expect(gate).toMatch(/^name: Require a passing main ci run for this commit\n/)
  expect(steps.findIndex((step) => step.includes('pnpm exec wrangler'))).toBeGreaterThan(download + 1)
  expect(gate).toMatch(/GH_TOKEN: \$\{\{ github\.token \}\}/)
  expect(gate).toMatch(/REPO: \$\{\{ github\.repository \}\}/)
  expect(gate).toMatch(/SHA: \$\{\{ github\.sha \}\}/)
  expect(gate).not.toMatch(/continue-on-error|\n +if:/)
  const script = gate.split('run: |\n')[1]
  if (!script) throw new Error('Missing deploy gate script')
  const mock = `gh() {
    [ "$1" = api ] && [ "$2" = "repos/example/site/actions/workflows/ci.yml/runs?branch=main&event=push&status=completed&per_page=20" ] &&
    [ "$3" = --jq ] && [ "$4" = '[.workflow_runs[] | select(.head_sha == "abc" and .conclusion == "success")] | length' ] || return 2
    echo "$COUNT"
    return "$RESULT"
  }`
  for (const [COUNT, RESULT, passes] of [
    ['1', '0', true],
    ['0', '0', false],
    ['', '0', false],
    ['1', '1', false],
  ] as const) {
    const env = { REPO: 'example/site', SHA: 'abc', COUNT, RESULT }
    const run = spawnSync('bash', ['-e', '-c', `${mock}\n${script}`], { env })
    expect(run.status === 0, JSON.stringify(env)).toBe(passes)
  }
})
