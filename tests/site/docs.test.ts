import { expect, test } from 'vitest'
import { docs } from '../../src/site/docs/render.ts'
import { plainText } from '../../src/site/llms.ts'
import { facts } from '../architecture/pages.ts'

test('ten inert guide cards follow the board groups', () => {
  const cards = [...docs().matchAll(/<div class="card" aria-disabled="true">(.*?)<\/div>/g)]
  expect(cards.map((card) => card[1]?.split('</strong>')[0]?.slice(8).replace('&amp;', '&'))).toEqual([
    'From Unity',
    'From Godot',
    'From Unreal',
    'From GameMaker',
    'From Web',
    'Determinism & Replay',
    'Mobile & Accessibility Shell',
    'Agent Rules & Skills',
    'Capabilities & MIT License',
    'FAQ',
  ])
  for (const [card] of cards) {
    expect(card).toContain('>Soon<')
    expect(card).not.toMatch(/<a |<button|tabindex/)
  }
  expect(plainText(facts)['llms-full.txt']).toContain('What a game is made of')
})
