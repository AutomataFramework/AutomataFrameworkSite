import type { SiteFacts } from '../facts/site-facts.ts'
import { type Feature, waitsFor } from './features.ts'
import { escapeText, GH, icon } from './icons.ts'
import type { Route } from './routes.ts'

export const GENERATED_TEXT = new Set(['/llms.txt', '/llms-full.txt', '/version.txt'])

interface Place {
  name: NonNullable<Route['current']>
  words: string
  to: string
  feature?: Feature
}
const NAV: Place[] = [
  { name: 'examples', words: 'Play Demos', to: '/examples/' },
  { name: 'agents', words: 'How AI Uses It', to: '/agents/' },
  { name: 'studio', words: 'Studio', to: '/studio/' },
  { name: 'docs', words: 'Get Started', to: '/docs/' },
  { name: 'architecture', words: "How it's built", to: '/architecture/' },
  { name: 'showcase', words: 'Showcase', to: '/showcase/', feature: 'showcase' },
]

/** The page itself, or the part of the site that a deeper page belongs to. */
const marks = (route: Pick<Route, 'path' | 'current'>, place: Place) =>
  route.path === place.to
    ? ' aria-current="page"'
    : route.current === place.name
      ? ' aria-current="true"'
      : ''

const searchButton = (words: string) =>
  `<button hidden type="button" class="hold search-open" data-search aria-label="Search">${icon('search')}<span>${words}</span><kbd>/</kbd></button>`

const brand = '<a class="brand" href="/" aria-label="Automata, home"><i></i>Automata</a>'

export function header(route: Pick<Route, 'path' | 'current'>) {
  const links = (end = '') =>
    NAV.map(
      (place) =>
        `<a href="${place.to}"${marks(route, place)}${waitsFor(place.feature)}>${place.words}${end}</a>`,
    ).join('')
  return `<header class="top"><div class="bar">
  ${brand}
  <nav class="nav" aria-label="Main">${links()}</nav>
  <div class="tools">
    ${searchButton('Search')}
    <a class="icon-link" href="${GH}/" aria-label="GitHub">${icon('github')}</a>
    <a class="button small" href="/docs/">Start free</a>
    <details class="menu"><summary aria-label="Menu">${icon('menu', 'open')}${icon('close', 'close')}</summary>
      <div class="drawer">
        <nav aria-label="Menu">${links(icon('next'))}</nav>
        ${searchButton('Search the guides and demos')}
        <div class="drawer-ctas"><a class="button line" href="${GH}/">${icon('github')}GitHub</a><a class="button" href="/docs/">Start free ${icon('arrow')}</a></div>
        <p class="fine">Free under MIT. It's a preview, so things can still change.</p>
      </div>
    </details>
  </div>
</div></header>
<dialog hidden class="search" aria-labelledby="search-title">
  <div class="search-top"><h2 id="search-title">Find your way</h2><button hidden type="button" class="button line small" data-search-close>Close</button></div>
  <label class="label" for="site-search">Search pages, guides, demos and the API
  <input role="combobox" aria-expanded="true" aria-controls="results" id="site-search" type="search" autocomplete="off" autofocus placeholder="Try replay or startGame" /></label>
  <div class="results" id="results" role="listbox" aria-label="Results"></div>
  <p class="search-foot"><span><kbd data-key></kbd> to search</span><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></p>
</dialog>`
}

const column = (title: string, links: [string, string, Feature?][]) =>
  `<div><h2>${title}</h2><ul>${links.map(([words, to, feature]) => `<li${waitsFor(feature)}><a href="${to}">${words}</a></li>`).join('')}</ul></div>`

export const footer = () => `<footer class="foot"><div class="wrap">
  <div class="foot-in">
    <div class="about">${brand}<p>A free, open source kit for making 2D and 3D web games with Claude, ChatGPT, and Gemini.</p></div>
    ${column('Make a game', [
      ['Get Started', '/docs/'],
      ['Play Demos', '/examples/'],
      ['How AI Uses It', '/agents/'],
      ['Showcase', '/showcase/', 'showcase'],
    ])}
    ${column('Studio', [
      ['What it is', '/studio/'],
      ['Free kit vs Studio', '/studio/#matrix'],
      ['Studio waitlist', '/studio/#waitlist'],
    ])}
    ${column('For engineers', [
      ["How it's built", '/architecture/'],
      ['API reference', '/api/'],
      ['Proof', '/proof/'],
      ['<code>llms.txt</code>', '/llms.txt'],
      ['Credits', '/architecture/#credits'],
    ])}
    ${column('Project', [
      ['GitHub', `${GH}/AutomataFramework`],
      ['npm', 'https://www.npmjs.com/package/create-automata'],
      ['MIT License', `${GH}/AutomataFramework/blob/main/LICENSE`],
      ['Font licences', '/licences.txt'],
      ['Privacy', '/privacy/'],
    ])}
  </div>
  <div class="legal"><span>© 2026 Automata Framework contributors. Free under the MIT License.</span><span>The games you make are yours.</span></div>
</div></footer>`

export function metadata(route: Route) {
  const origin = 'https://automataframework.com'
  const { picture, path } = route
  const title = escapeText(route.title),
    description = escapeText(route.description)
  return `<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#ffffff" />
<link rel="icon" href="/icon.svg?v=b" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
${route.hidden ? '<meta name="robots" content="noindex" />' : ''}
<title>${title}</title>
<meta name="description" content="${description}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:url" content="${origin}${path}" />
<meta property="og:image" content="${origin}${picture.address}" />
<meta property="og:image:alt" content="${escapeText(picture.alt)}" />
<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />`
}

export function renderPage(shell: string, route: Route, facts: SiteFacts) {
  return shell
    .replace('<!-- site:head -->', () => metadata(route))
    .replace('<!-- site:top -->', () => header(route))
    .replace('<!-- site:main -->', () => route.main(facts))
    .replace('<!-- site:foot -->', footer)
}
