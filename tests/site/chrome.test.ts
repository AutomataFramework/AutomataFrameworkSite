import { expect, test } from 'vitest'
import { footer, header } from '../../src/site/chrome.ts'

const nav = (html: string) => html.match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0] ?? ''

test('the bar lists the approved pages in order, and Showcase waits for real games', () => {
  const links = [...nav(header({ path: '/', current: null })).matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)/g)]
  expect(links.map(([, to, , words]) => [words, to])).toEqual([
    ['Play Demos', '/examples/'],
    ['How AI Uses It', '/agents/'],
    ['Studio', '/studio/'],
    ['Get Started', '/docs/'],
    ["How it's built", '/architecture/'],
    ['Showcase', '/showcase/'],
  ])
  expect(links.filter(([, , marks = '']) => marks.includes('hidden')).map(([, to]) => to)).toEqual([
    '/showcase/',
  ])
})

test('a page marks itself, and a deeper page marks the part of the site it belongs to', () => {
  const marks = (html: string) =>
    [...nav(html).matchAll(/href="([^"]+)" aria-current="([^"]+)"/g)].map(([, to, mark]) => [to, mark])
  expect(marks(header({ path: '/docs/', current: 'docs' }))).toEqual([['/docs/', 'page']])
  expect(marks(header({ path: '/api/', current: 'docs' }))).toEqual([['/docs/', 'true']])
  expect(marks(header({ path: '/privacy/', current: null }))).toEqual([])
})

test('footer headings appear only above available links', () => {
  const html = footer()
  for (const title of ['Make a game', 'Studio', 'For engineers', 'Project'])
    expect(html).toContain(`<h2>${title}</h2><ul><li>`)
  expect(html).toContain('href="/llms.txt"')
  expect(html).toContain('<li data-feature="showcase" hidden><a href="/showcase/">')
})
