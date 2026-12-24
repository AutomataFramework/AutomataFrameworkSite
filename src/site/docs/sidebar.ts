import { GH, icon } from '../icons.ts'
import { type GroupName, guides, type Page } from './guides.ts'

/** A line in the list. Without an address it is a plan, and says so. */
interface Line {
  words: string
  to?: string
  tag?: string
}
interface Group {
  name: GroupName | 'File formats' | 'Coming from another engine'
  open?: true
  lines: Line[]
}
function guide(slug: string): Line {
  const found = guides.find((one) => one.slug === slug)
  if (!found) throw Error(`There is no guide "${slug}".`)
  return found.state === 'written' ? { words: found.title, to: `/docs/${slug}/` } : { words: found.title }
}
const demo = (words: string, slug: string): Line => ({ words, to: `/examples/${slug}/`, tag: 'demo' })

const EASY: Group[] = [
  {
    name: 'Get started',
    open: true,
    lines: [
      { words: 'Make your first game', to: '/docs/' },
      { words: 'Quick start, by hand', to: '/start/' },
      guide('overview'),
      { words: 'Share a link with friends', to: '/start/#share' },
      guide('faq'),
    ],
  },
  {
    name: 'Make it yours',
    open: true,
    lines: [
      demo('Menus and saves', 'page-around-the-game'),
      demo('Controls', 'move-with-anything'),
      demo('Sounds and music', 'music-and-sounds'),
      demo('Other languages', 'say-hello'),
      guide('mobile-and-accessibility-shell'),
      { words: 'Characters' },
      { words: 'Lighting and art styles' },
    ],
  },
]
const UNDER: Group[] = [
  {
    name: "How it's built",
    lines: [
      { words: 'Overview', to: '/architecture/' },
      guide('capabilities-and-mit-license'),
      { words: 'Proof', to: '/proof/' },
      { words: 'Changes', to: `${GH}/AutomataFramework/commits/main` },
    ],
  },
  {
    name: 'Game code',
    lines: [
      { words: 'API reference', to: '/api/' },
      guide('determinism-and-replay'),
      { words: 'AtomicOp', tag: 'next' },
    ],
  },
  { name: 'File formats', lines: ['Scenes', 'Screens', 'Controls and page'].map((words) => ({ words })) },
  {
    name: 'Commands and tools',
    lines: [
      guide('agent-rules-and-skills'),
      { words: 'What your AI can call', to: '/agents/#kit' },
      { words: 'CLI and MCP', to: '/architecture/#interface' },
    ],
  },
  {
    name: 'Coming from another engine',
    lines: guides.filter((one) => one.state === 'soon').map((one) => guide(one.slug)),
  },
]

function line({ words, to, tag }: Line, current: string) {
  const name = words.replaceAll('&', '&amp;')
  if (!to) return `<li><span>${name}<span class="soon">${tag ?? 'Soon'}</span></span></li>`
  return `<li><a href="${to}"${to === current ? ' aria-current="page"' : ''}>${name}${tag ? `<span class="soon">${tag}</span>` : ''}</a></li>`
}

/** Every guide, with the current one marked. `version` is the preview that the pages describe. */
export function guideList(page: Page, path: string, version: string) {
  const group = ({ name, open, lines }: Group) =>
    `<details class="guides"${open || name === page.group ? ' open' : ''}><summary>${name}${icon('next')}</summary><ul>${lines.map((one) => line(one, path)).join('')}</ul></details>`
  return `<nav class="docs-nav" aria-label="Guides"><p class="version"><span>Version</span><b>${version} · preview</b></p>
  ${EASY.map(group).join('')}<p class="under">UNDER THE HOOD</p>${UNDER.map(group).join('')}</nav>`
}
