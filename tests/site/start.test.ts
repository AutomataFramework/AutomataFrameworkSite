import { expect, test } from 'vitest'
import { start } from '../../src/site/pages/start.ts'
import { facts, pages } from '../architecture/pages.ts'

test('command panels use starter scripts with the preview warning', () => {
  for (const [, name] of start().matchAll(/npm run (\w+)/g)) expect(facts.commands).toContain(name)
  for (const { html } of pages)
    if (html.includes('npm create automata'))
      expect(html).toContain('It is a preview, so formats may change.')
})
