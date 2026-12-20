import { expect, test } from 'vitest'
import { home } from '../../src/site/home.ts'
import { facts } from '../architecture/pages.ts'

test('each excerpt is real and links to the recorded commit', () => {
  const html = home(facts)
  for (const [file, source] of Object.entries(facts.shownFiles)) {
    expect(html).toContain(`/blob/${facts.sources.examples}/${file}`)
    for (const line of source.trim().split('\n').slice(0, 8))
      expect(html).toContain(line.replaceAll('"', '&quot;'))
  }
  expect(html).toContain(`${facts.liveSlugs.length} examples`)
})
