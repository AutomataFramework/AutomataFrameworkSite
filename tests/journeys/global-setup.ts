import { execFileSync } from 'node:child_process'
export default function seed() {
  const database = ['automata-waitlist', '--local', '--persist-to', '.wrangler/journeys']
  for (const args of [
    ['migrations', 'apply', ...database],
    ['execute', ...database, '--file', 'tests/fixtures/waitlist-seed.sql'],
  ]) {
    execFileSync('pnpm', ['exec', 'wrangler', 'd1', ...args], {
      stdio: ['ignore', 'inherit', 'inherit'],
      env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    })
  }
}
