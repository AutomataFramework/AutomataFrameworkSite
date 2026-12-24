import { expect, test } from 'vitest'
import { EXAMPLES } from '../../src/examples/list.ts'
import { home } from '../../src/site/pages/home.ts'
import { CREATE } from '../../src/site/starter.ts'
import { facts } from '../architecture/pages.ts'

const html = home(facts)

test('the home page counts real demos and tools, and names the three AIs', () => {
  expect(html).toContain(String(EXAMPLES.length))
  for (const name of ['Claude', 'ChatGPT', 'Gemini']) expect(html).toContain(name)
  expect(html).toContain(CREATE)
})

test('the studio logos wait for real studios', () => {
  expect(html).toMatch(/<section class="logos-band[^>]*data-feature="studio-logos" hidden/)
})
