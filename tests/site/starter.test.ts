import { expect, test } from 'vitest'
import { CREATE, CREATE_BUN, CREATE_PNPM } from '../../src/site/starter.ts'
import { facts, pages } from '../architecture/pages.ts'

test('the site makes a 2D game until the 3D package is on npm', () => {
  expect(facts.sources.npm['create-automata']?.version).toContain('preview')
  // When this fails, the 3D starter can be installed: switch `src/site/starter.ts` to `--3d` and update the words.
  expect(Object.keys(facts.sources.npm)).not.toContain('@automataframework/3d')
  for (const command of [CREATE, CREATE_PNPM, CREATE_BUN]) expect(command).toMatch(/@preview my-game .*--2d$/)
})

test('every shown create command is one of the three that work', () => {
  for (const { route, html } of pages)
    for (const [shown] of html
      .replaceAll(/<span class="nowrap">([^<]+)<\/span>/g, '$1')
      .matchAll(/(?:npm|pnpm|bun) create automata[^"&<]*/g))
      expect(
        [CREATE, CREATE_PNPM, CREATE_BUN].some((command) => shown.startsWith(command)),
        `${route.path}: ${shown}`,
      ).toBe(true)
})
