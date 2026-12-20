import type { SiteFacts } from '../facts/site-facts.ts'
import { escapeText, GH, icon } from './icons.ts'
import { ROUTES, type Route } from './routes.ts'
export const GENERATED_TEXT = new Set(['/llms.txt', '/llms-full.txt', '/version.txt'])

export function linkTo(path: string, words: string, attributes = '') {
  if (
    !path.startsWith(`${GH}/`) &&
    path !== '/licences.txt' &&
    !GENERATED_TEXT.has(path) &&
    !ROUTES.some((route) => route.path === path.split('#')[0])
  )
    return ''
  return `<a href="${path}"${attributes}>${words}</a>`
}
const LINKS = [
  ['examples', 'Examples', '/#examples'],
  ['docs', 'Docs', '/docs/'],
  ['api', 'API', '/api/'],
  ['agents', 'Agents', '/agents/'],
  ['proof', 'Proof', '/proof/'],
] as const

export function searchButton(wide = false) {
  return `<button hidden type="button" class="search-${wide ? 'wide' : 'open'}" data-search${wide ? '' : ' aria-label="Search"'}><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.3 4.3-1.4 1.4-4.3-4.3A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"/></svg><span>${wide ? 'Search the docs, the API and the examples' : 'Search'}</span><kbd data-key></kbd></button>`
}
export function header(current: Route['current']) {
  const at = (name: string) => (current === name ? ' aria-current="page"' : '')
  return `<header class="top"><div class="wrap bar">
  <a class="wordmark" href="/" aria-label="Automata Framework, home">automata</a>
  <nav class="links" aria-label="Site">${LINKS.map(([name, words, to]) => linkTo(to, words, at(name))).join('')}</nav>
  <div class="tools">
    ${searchButton()}
    <a class="gh" href="${GH}/" aria-label="GitHub">${icon.github}</a>
    ${linkTo('/start/', 'Start', ` class="btn small"${at('start')}`)}
    <details class="menu"><summary aria-label="Menu">${icon.menu}</summary>
      <nav aria-label="All pages">${linkTo('/start/', 'Start', at('start'))}${LINKS.map(([name, words, to]) => linkTo(to, words, at(name))).join('')}<a href="${GH}/">GitHub</a></nav>
    </details>
  </div>
</div></header>
<dialog hidden class="search" aria-labelledby="search-title">
  <div class="search-top"><h2 id="search-title">Find your way</h2><button hidden type="button" class="btn quiet small" data-search-close>Close</button></div>
  <label class="label" for="site-search">Search pages, docs, the API and examples
  <input role="combobox" aria-expanded="true" aria-controls="results" id="site-search" type="search" autocomplete="off" autofocus placeholder="Try replay or startGame" /></label>
  <div class="results" id="results" role="listbox" aria-label="Results"></div>
  <p class="search-foot"><kbd data-key></kbd><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></p>
</dialog>`
}

const column = (title: string, links: [string, string][]) => {
  const items = links.map(([words, to]) => linkTo(to, words)).join('')
  return items ? `<div><h3>${title}</h3>${items}</div>` : ''
}
export const footer = () => `<footer><div class="wrap">
  <div><a class="wordmark" href="/" aria-label="Automata Framework, home">automata</a><p>Automata Framework is free and MIT licensed.</p></div>
  <nav aria-label="More">
    ${column('Make', [
      ['Quick start', '/start/'],
      ['Examples', '/#examples'],
      ['Agents and skills', '/agents/'],
    ])}
    ${column('Read', [
      ['Docs', '/docs/'],
      ['API reference', '/api/'],
      ['Proof and what’s inside', '/proof/'],
      ['llms.txt', '/llms.txt'],
    ])}
    ${column('Look inside', [
      ['Framework on GitHub', `${GH}/AutomataFramework`],
      ['Examples on GitHub', `${GH}/AutomataFrameworkExamples`],
      ['Editors on GitHub', `${GH}/AutomataFrameworkEditors`],
    ])}
    ${column('About', [
      ['What works today', '/#today'],
      ['Privacy', '/privacy/'],
      ['Font licences', '/licences.txt'],
    ])}
  </nav>
</div></footer>`

/** A panel of commands or a file: `$ ` starts a line the reader types, `# ` a quiet note. */
export function term(title: string, lines: string[], foot = '') {
  const rows = lines.map((line) =>
    line.startsWith('$ ')
      ? `<span class="q">$ </span>${escapeText(line.slice(2))}`
      : line.startsWith('# ')
        ? `<span class="q">${escapeText(line.slice(2))}</span>`
        : escapeText(line),
  )
  return `<div class="panel term"><p class="panel-head">${escapeText(title)}</p><pre class="code" tabindex="0">${rows.join('\n')}</pre>${foot ? `<p class="panel-foot">${foot}</p>` : ''}</div>`
}

export const head = (kicker: string, title: string, sub: string) =>
  `<div class="page-head"><div class="wrap"><p class="kicker label">${kicker}</p><h1>${title}</h1><p class="lede">${sub}</p></div></div>`

export function metadata(route: Route) {
  const origin = 'https://automataframework.com'
  const { picture, path } = route
  const title = escapeText(route.title),
    description = escapeText(route.description)
  return `<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#112F2C" />
<link rel="icon" href="/icon.svg?v=a" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
${path.startsWith('/waitlist/') ? '<meta name="robots" content="noindex" />' : ''}
<title>${title}</title>
<meta name="description" content="${description}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:url" content="${origin}${path}" />
<meta property="og:image" content="${origin}${picture.address}" />
<meta property="og:image:alt" content="${escapeText(picture.alt)}" />
${picture.width ? `<meta property="og:image:width" content="${picture.width}" /><meta property="og:image:height" content="${picture.height}" />` : ''}
<meta name="twitter:card" content="summary_large_image" />`
}

export function renderPage(shell: string, route: Route, facts: SiteFacts) {
  return shell
    .replace('<!-- site:head -->', () => metadata(route))
    .replace('<!-- site:top -->', () => header(route.current))
    .replace('<!-- site:main -->', () => route.main(facts))
    .replace('<!-- site:foot -->', footer)
}
