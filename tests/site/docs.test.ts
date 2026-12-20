import { expect, test } from 'vitest'
import { api, command, mcpTool } from '../../src/site/docs/checked.ts'
import { written } from '../../src/site/docs/guides.ts'
import { docs, guideText } from '../../src/site/docs/render.ts'
import { plainText } from '../../src/site/llms.ts'
import { facts } from '../architecture/pages.ts'

test('five inert guide cards follow the board groups', () => {
  const cards = [...docs().matchAll(/<div class="card" aria-disabled="true">(.*?)<\/div>/g)]
  expect(cards.map((card) => card[1]?.split('</strong>')[0]?.slice(8).replace('&amp;', '&'))).toEqual([
    'From Unity',
    'From Godot',
    'From Unreal',
    'From GameMaker',
    'From Web',
  ])
  for (const [card] of cards) {
    expect(card).toContain('>Soon<')
    expect(card).not.toMatch(/<a |<button|tabindex/)
  }
  expect(plainText(facts)['llms-full.txt']).toContain('What a game is made of')
})

test.each([
  ['Determinism & Replay', ['recordPlay', 'replayPlay', 'hashState', ...facts.frameworkEngines]],
  ['Agent Rules & Skills', [...facts.skills.map((skill) => skill.name), ...facts.mcpTools, 'check -- --fix']],
  ['FAQ', ['Being built', 'Firefox', 'Framework on GitHub']],
  ['Mobile & Accessibility Shell', ['touchStick', `${facts.languages.length} languages`, 'contrast']],
  [
    'Capabilities & MIT License',
    ['Being built', 'GPL-3.0-or-later', ...facts.packages.map((pkg) => pkg.name)],
  ],
] as const)('%s has a page and readable text in the reference', (title, words) => {
  const guide = written.find((entry) => entry.title === title)
  if (!guide) throw Error(`Missing guide: ${title}`)
  const body = guideText(guide)
  for (const word of words) expect(body).toContain(word)
  expect(body).not.toMatch(/<[^>]+>|&amp;|undefined/)
  const files = plainText(facts)
  expect(files['llms.txt']).toContain(`/docs/${guide.slug}/`)
  expect(files['llms-full.txt']).toContain(body)
  expect(files['llms-full.txt']).not.toMatch(/From (Unity|Godot|Unreal|GameMaker|Web)/)
})

test('guide names must be published and commands must exist', () => {
  expect(() => api('noSuchFunction')).toThrow(/unpublished.*noSuchFunction/)
  expect(() => api('Health')).toThrow(/unpublished.*Health/)
  expect(() => mcpTool('no_such_tool')).toThrow(/MCP tool.*no_such_tool/)
  expect(() => command('noSuchScript')).toThrow(/command.*noSuchScript/)
})
