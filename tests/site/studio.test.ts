import { expect, test } from 'vitest'
import { pages } from '../architecture/pages.ts'

const html = pages.find(({ route }) => route.path === '/studio/')?.html ?? ''

test('Studio says it is not out yet, and shows its window as a design preview', () => {
  expect(html).toContain('Coming soon')
  expect(html).toContain("This is a design preview. Studio isn't out yet.")
})

test('the closed waitlist cannot take or send an address, and says so', () => {
  const form = html.match(/<form[\s\S]*?<\/form>/g) ?? []
  expect(form).toHaveLength(1)
  expect(form[0]).toMatch(/^<form><fieldset disabled /)
  expect(form[0]).not.toMatch(/action=|formaction=| name=/)
  expect(html).toContain('This form is switched off, so nothing is sent or saved.')
})
