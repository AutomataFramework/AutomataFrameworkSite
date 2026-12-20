import { expect, test } from 'vitest'
import { checkClaims } from '../../src/facts/claims.ts'
import { facts } from '../architecture/pages.ts'

test.each([
  ['same-ending-everywhere', { siteEngines: [] }, 'Firefox'],
  ['the-page-around-is-built-in', { languages: [] }, 'languages'],
  [
    'plays-with-anything',
    { liveSlugs: facts.liveSlugs.filter((slug) => slug !== 'move-with-anything') },
    'move-with-anything',
  ],
  ['plays-together', { packages: [] }, 'rooms package'],
  ['replays-and-captures', { commands: [] }, 'record, replay or shot'],
  ['extensions-are-opt-in', { extensions: [] }, 'no features'],
  ['skills-ship-with-the-starter', { mcp: false }, 'tools file'],
] satisfies [string, Partial<typeof facts>, string][])('rejects broken proof %s', (proof, change, reason) => {
  expect(() => checkClaims({ ...facts, ...change })).toThrow(new RegExp(`${proof}.*${reason}`))
})
