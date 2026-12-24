import { expect, test } from 'vitest'
import { start } from '../../src/site/pages/start.ts'
import { facts, pages } from '../architecture/pages.ts'

test('command panels use starter scripts with the preview warning', () => {
  const commands = [...start(facts).matchAll(/npm run (\w+)/g)]
  expect(commands.length).toBeGreaterThan(3)
  for (const [, name] of commands) expect(facts.commands).toContain(name)
  for (const { html } of pages)
    if (html.includes('npm create automata'))
      expect(html).toContain('It is a preview, so formats may change.')
})
