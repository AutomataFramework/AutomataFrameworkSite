import { expect, test } from 'vitest'
import { pages } from './pages.ts'

test('only external scripts and styles and native controls', () => {
  for (const { html } of pages)
    expect(html).not.toMatch(/<script(?![^>]*src="\/)| style=| on\w+=|<button(?![^>]*(hidden|type="submit"))/)
})
