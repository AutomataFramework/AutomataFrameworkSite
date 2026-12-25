import { expect, test } from 'vitest'
import { api, command, mcpTool } from '../../src/site/docs/checked.ts'
import { written } from '../../src/site/docs/guides.ts'
import { docs, FIRST, guideText } from '../../src/site/docs/render.ts'
import { guideList } from '../../src/site/docs/sidebar.ts'
import { plainText } from '../../src/site/llms.ts'
import { facts, pages } from '../architecture/pages.ts'

/** One group of the guide list, as [words, address] pairs. A plan has no address. */
function groupOf(html: string, name: string) {
  const group = html.match(new RegExp(`<summary>${name}<.*?</details>`, 's'))?.[0] ?? ''
  return [...group.matchAll(/<li><(?:a href="([^"]+)"[^>]*|span)>([^<]+)/g)].map(([, to, words]) => [
    words,
    to,
  ])
}
const list = guideList(FIRST, '/docs/', '0.0.1')

test('the five guides for other engines are plain text marked Soon', () => {
  expect(groupOf(list, 'Coming from another engine')).toEqual([
    ['From Unity', undefined],
    ['From Godot', undefined],
    ['From Unreal', undefined],
    ['From GameMaker', undefined],
    ['From Web', undefined],
  ])
  for (const [line] of list.matchAll(/<li><span>[\s\S]*?<\/li>/g)) {
    expect(line).toMatch(/class="soon">(Soon|next)</)
    expect(line).not.toMatch(/<a |<button|tabindex/)
  }
  expect(plainText(facts)['llms-full.txt']).toContain('What a game is made of')
})

test('the first link under "How it\'s built" is its overview, and no group repeats its own name', () => {
  expect(groupOf(list, "How it's built")[0]).toEqual(['Overview', '/architecture/'])
  for (const [, name = ''] of list.matchAll(/<summary>([^<]+)</g))
    expect(groupOf(list, name).map(([words]) => words)).not.toContain(name)
})

test('the guide list reaches every written guide, Quick start, Proof and the API', () => {
  for (const path of [
    '/docs/',
    '/start/',
    '/proof/',
    '/api/',
    ...written.map(({ slug }) => `/docs/${slug}/`),
  ])
    expect(list).toContain(`href="${path}"`)
  expect(list.match(/aria-current="page"/g)).toHaveLength(1)
})

test('each guide offers Markdown and llms.txt without a source edit link', () => {
  for (const { route, html } of pages.filter(({ route }) => route.path.startsWith('/docs/'))) {
    expect(html, route.path).not.toContain('Edit this page')
    expect(html, route.path).not.toContain('blob/main/src/site/docs/')
    expect(html, route.path).toContain('Copy as Markdown')
    expect(html, route.path).toMatch(/href="\/llms\.txt">.*Open llms\.txt<\/a>/)
  }
  expect(docs(facts)).toContain('<h1>Make your first game.</h1>')
})

test.each([
  ['Determinism & Replay', ['recordPlay', 'replayPlay', 'hashState', ...facts.frameworkEngines]],
  ['Agent Rules & Skills', [...facts.skills.map((skill) => skill.name), ...facts.mcpTools, 'check -- --fix']],
  ['FAQ', ['Firefox', 'GitHub']],
  ['Phone controls and the settings menu', ['touchStick', `${facts.languages.length} languages`, 'contrast']],
  ['Capabilities & MIT License', ['MIT', ...facts.packages.map((pkg) => pkg.name)]],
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
