import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { EXAMPLES, filesAddress } from '../../src/examples/list.ts'
import { examples } from '../../src/site/pages/examples.ts'
import { showcase } from '../../src/site/pages/showcase.ts'
import { CREATE } from '../../src/site/starter.ts'

const html = examples()

test('the gallery shows every demo once, with its own play link, source and remix prompt', () => {
  const cards = html.split('<article class="card"').slice(1)
  expect(cards).toHaveLength(EXAMPLES.length)
  for (const [at, example] of EXAMPLES.entries()) {
    const card = cards[at] ?? ''
    expect(card).toContain(`<h2>${example.name}</h2>`)
    expect(card).toContain(`href="/examples/${example.slug}/"`)
    expect(card).toContain(`href="${filesAddress(example)}"`)
    const prompt = card.match(/data-copy="([^"]+)"/)?.[1]?.replaceAll('&quot;', '"')
    expect(prompt, example.slug).toContain(`Run "${CREATE}"`)
    expect(prompt, example.slug).toContain(filesAddress(example))
  }
})

test('each filter counts its cards, and has a style that shows only them', () => {
  const styles = globSync('src/styles/*.css')
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n')
  for (const page of [html, showcase()]) {
    const kinds = [...page.matchAll(/data-kinds="([^"]+)"/g)].map(([, words = '']) => words.split(' '))
    const pills = [...page.matchAll(/value="([^"]+)"[^>]*\/>[^<]*<span>(\d+)</g)]
    expect(pills.length).toBeGreaterThan(2)
    for (const [, value = '', count] of pills) {
      const shown = value === 'all' ? kinds : kinds.filter((words) => words.includes(value))
      expect(shown, value).toHaveLength(Number(count))
      if (value !== 'all') expect(styles, value).toMatch(new RegExp(`value="?${value}"?\\]`))
    }
  }
})
