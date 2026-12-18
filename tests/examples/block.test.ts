import { existsSync, readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { exampleHead, examplesBlock, pickedOn } from '../../src/examples/block.ts'
import { EXAMPLES, EXAMPLES_HOST, GROUPS } from '../../src/examples/list.ts'

const [first, second] = EXAMPLES

describe('the examples block', () => {
  test('marks only the picked example, and frames it', () => {
    if (!first || !second) throw new Error('The tests need two examples.')
    const html = examplesBlock(second.slug, 2)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
    expect(html).toContain(`<a class="row" href="/examples/${second.slug}/" aria-current="page">`)
    expect(html).toContain(`<a class="row" href="/examples/${first.slug}/">`)
    expect(html).toContain(`<iframe src="${EXAMPLES_HOST}/${second.slug}/" title="${second.name}"`)
    expect(html).toContain(`<h2 class="title">${second.name}</h2>`)
    expect(examplesBlock(second.slug, 1)).toContain(`<h1 class="title">${second.name}</h1>`)
  })

  test('only Change it live and One more episode get room for a pane', () => {
    for (const { slug } of EXAMPLES) {
      const frame = slug === 'change-it-live' || slug === 'one-more-episode' ? 'frame pane' : 'frame'
      expect(examplesBlock(slug, 1), slug).toContain(`<div class="${frame}"><iframe`)
    }
  })

  test('never says the example is running: it waits, dimmed, under its own "Click to try"', () => {
    if (!second) throw new Error('The tests need two examples.')
    const html = examplesBlock(second.slug, 2)
    expect(html).not.toMatch(/running/i)
    expect(html).not.toContain('class="running"')
  })

  test('refuses an example that is not in the list', () => {
    expect(() => examplesBlock('no-such-example', 2)).toThrow('no-such-example')
  })
})

describe('which example a page shows', () => {
  test('the home page shows the first; an example page shows its own', () => {
    expect(pickedOn('/index.html')).toEqual({ slug: first?.slug, heading: 2 })
    expect(pickedOn(`/examples/${second?.slug}/index.html`)).toEqual({ slug: second?.slug, heading: 1 })
    expect(pickedOn('/privacy/index.html')).toBeNull()
  })

  test('an example page gets its own share title, line and picture', () => {
    const head = exampleHead(second?.slug ?? '')
    expect(head).toContain(`<title>${second?.name}: an Automata example</title>`)
    expect(head).toContain(
      `<meta property="og:image" content="https://automataframework.com/examples/${second?.slug}.png" />`,
    )
    expect(head).toContain(
      `<meta property="og:url" content="https://automataframework.com/examples/${second?.slug}/" />`,
    )
  })
})

describe('the rows', () => {
  test('Multiplayer lists Play together with its core folder', () => {
    const multiplayer = GROUPS.find((group) => group.label === 'Multiplayer')
    expect(multiplayer?.examples).toContainEqual(
      expect.objectContaining({ name: 'Play together', slug: 'play-together', folder: 'core/play-together' }),
    )
  })

  test('Menus and screens lists the examples in order with their matching core folders', () => {
    const slugs = [
      'settings-for-everyone',
      'save-and-come-back',
      'music-and-sounds',
      'say-hello',
      'record-and-replay',
      'change-it-live',
      'one-more-episode',
      'wide-world',
      'game-rules',
      'little-helpers',
    ]
    const menus = GROUPS.find((group) => group.label === 'Menus and screens')
    expect(menus?.examples.map(({ slug, folder }) => ({ slug, folder }))).toEqual(
      slugs.map((slug) => ({ slug, folder: `core/${slug}` })),
    )
  })
})

describe('the pages on disk', () => {
  test('every example in the list has its page and share picture, and every page is in the list', () => {
    for (const example of EXAMPLES) {
      expect(existsSync(`examples/${example.slug}/index.html`), example.slug).toBe(true)
      expect(existsSync(`public/examples/${example.slug}.png`), example.slug).toBe(true)
    }
    expect(readdirSync('examples').sort()).toEqual(EXAMPLES.map((example) => example.slug).sort())
  })
})
