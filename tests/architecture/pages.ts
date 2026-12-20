import { readFileSync } from 'node:fs'
import snapshot from '../../src/facts/facts.json'
import { siteFacts } from '../../src/facts/site-facts.ts'
import { renderPage } from '../../src/site/chrome.ts'
import { ENGINES } from '../../src/site/engines.ts'
import { ROUTES } from '../../src/site/routes.ts'
export const facts = siteFacts(snapshot, ENGINES)
export const pages = ROUTES.map((route) => {
  const shell = readFileSync(route.file, 'utf8')
  const html = renderPage(shell, route, facts)
  return { route, shell, html }
})
