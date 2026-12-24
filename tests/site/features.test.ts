import { expect, test } from 'vitest'
import { featuresFor, isOn } from '../../src/site/features.ts'
import { plainText } from '../../src/site/llms.ts'
import { ROUTES } from '../../src/site/routes.ts'
import { searchIndex } from '../../src/site/search.ts'
import { facts, pages } from '../architecture/pages.ts'

const showcase = pages.find(({ route }) => route.path === '/showcase/')

test('Showcase and the studio logos are off until an address asks for them', () => {
  expect([isOn('showcase'), isOn('studio-logos')]).toEqual([false, false])
  expect([...featuresFor('')]).toEqual([])
  expect([...featuresFor('?features=showcase')]).toEqual(['showcase'])
  expect([...featuresFor('?features=showcase,studio-logos')]).toEqual(['showcase', 'studio-logos'])
  expect([...featuresFor('?features=anything-else')]).toEqual([])
})

test('while it is off, Showcase stays out of search, the text files and search engines', () => {
  expect(searchIndex(ROUTES).filter((result) => /showcase/i.test(result.path + result.title))).toEqual([])
  for (const text of Object.values(plainText(facts))) expect(text).not.toMatch(/showcase/i)
  expect(showcase?.html).toContain('<meta name="robots" content="noindex" />')
})

test('every link to Showcase waits for the feature', () => {
  for (const { route, html } of pages)
    for (const [link] of html.matchAll(/(?:<li[^>]*>)?<a href="\/showcase\/"[^>]*>/g))
      expect(link, route.path).toContain('data-feature="showcase" hidden')
})

test('Showcase says its slots are placeholders, and offers nothing to play or send', () => {
  const main = showcase?.html.match(/<main>[\s\S]*<\/main>/)?.[0] ?? ''
  expect(main.match(/· placeholder</g)).toHaveLength(7)
  expect(main).toContain('<form><fieldset disabled')
  for (const [, to] of main.matchAll(/href="([^"]+)"/g)) expect(to).toBe('#submit')
})
