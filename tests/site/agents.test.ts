import { expect, test } from 'vitest'
import { agents } from '../../src/site/pages/agents.ts'
import { facts } from '../architecture/pages.ts'

test('all shown commands and tools belong to the starter', () => {
  const html = agents(facts)
  for (const [, name] of html.matchAll(/(?:npm run|automata) (\w+)/g)) expect(facts.commands).toContain(name)
  for (const tool of facts.mcpTools) expect(html).toMatch(new RegExp(`\\b${tool}\\b +\\w`))
  expect(facts.mcp).toBe(true)
  for (const path of ['AGENTS.md', '.mcp.json', '.agents/skills/']) expect(html).toContain(path)
})
