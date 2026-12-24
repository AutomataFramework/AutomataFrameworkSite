import { EXAMPLES } from '../examples/list.ts'
import type { SiteFacts } from '../facts/site-facts.ts'
import { written } from './docs/guides.ts'
import { docs, guidePage } from './docs/render.ts'
import { isOn } from './features.ts'
import { agents } from './pages/agents.ts'
import { api } from './pages/api.ts'
import { architecture } from './pages/architecture.ts'
import { example, examples } from './pages/examples.ts'
import { home } from './pages/home.ts'
import * as plain from './pages/plain.ts'
import { proof } from './pages/proof.ts'
import { showcase } from './pages/showcase.ts'
import { start } from './pages/start.ts'
import { studio } from './pages/studio.ts'

export interface Route {
  path: string
  file: string
  title: string
  description: string
  /** The part of the site in the menu that this page belongs to. */
  current: 'examples' | 'agents' | 'studio' | 'docs' | 'architecture' | 'showcase' | null
  picture: { address: string; alt: string }
  main(facts: SiteFacts): string
  /** How search shows the page. A page without it is in no list: not search, not `llms.txt`. */
  listed: { kind: 'Page' | 'Doc' | 'Demo'; title: string; detail: string } | null
  /** Asks search engines to leave the page out. */
  hidden?: true
}
type Kind = NonNullable<Route['listed']>['kind']

function unlisted(path: string, title: string, description: string, main: Route['main']): Route {
  return {
    path,
    title: `${title} · Automata`,
    description,
    main,
    current: null,
    file: path.slice(1) + (path.endsWith('/') ? 'index.html' : ''),
    picture: {
      address: '/share.png',
      alt: 'Automata. Make a browser game with AI and actually finish it.',
    },
    listed: null,
  }
}
const page = (
  path: string,
  title: string,
  description: string,
  main: Route['main'],
  current: Route['current'],
  kind: Kind = 'Page',
): Route => ({
  ...unlisted(path, title, description, main),
  current,
  listed: { kind, title, detail: description },
})
const waitlist = (...parts: Parameters<typeof unlisted>): Route => ({ ...unlisted(...parts), hidden: true })

const showcasePage = page(
  '/showcase/',
  'Showcase',
  'A preview of the Automata showcase page. It stays hidden until there are real games to show.',
  showcase,
  'showcase',
)

export const ROUTES: Route[] = [
  {
    ...page(
      '/',
      'Automata',
      'A free, open source kit for making 2D and 3D web games with Claude, ChatGPT, and Gemini. Menus, saves, lighting, 3D characters and phone controls come with it.',
      home,
      null,
    ),
    title: 'Automata: make a browser game with AI and actually finish it',
  },
  page(
    '/examples/',
    'Play Demos',
    'Small Automata games you can play in your browser and remix with Claude, ChatGPT, or Gemini.',
    examples,
    'examples',
  ),
  page(
    '/agents/',
    'How AI Uses It',
    'With Automata, Claude, ChatGPT, or Gemini can run your game, take a screenshot and check for mistakes before telling you a change is done.',
    agents,
    'agents',
  ),
  page(
    '/studio/',
    'Studio',
    'Automata Studio is a desktop app in the works for placing things with a mouse. It saves to the same files Claude, ChatGPT, and Gemini edit, and the free kit never needs it.',
    studio,
    'studio',
  ),
  page(
    '/docs/',
    'Make your first game',
    'Paste one prompt into Claude, ChatGPT, or Gemini and have a small game running in about five minutes.',
    docs,
    'docs',
  ),
  page(
    '/architecture/',
    "How it's built",
    'How Automata is built: the packages and pinned versions, the workspace layers, six architecture decisions with their trade-offs, and credits.',
    architecture,
    'architecture',
  ),
  isOn('showcase') ? showcasePage : { ...showcasePage, listed: null, hidden: true },
  page(
    '/start/',
    'Quick start',
    'Make, play, change, check and share a game from a terminal.',
    start,
    'docs',
  ),
  page('/proof/', 'Proof', 'Numbers you can check, and the proof behind each claim.', proof, 'architecture'),
  page('/api/', 'API reference', 'Every name, by package.', api, 'docs'),
  ...written.map((guide) =>
    page(`/docs/${guide.slug}/`, guide.title, guide.line, (facts) => guidePage(facts, guide), 'docs', 'Doc'),
  ),
  ...EXAMPLES.map(({ slug, name, line }) => ({
    ...page(`/examples/${slug}/`, name, line, (facts) => example(facts, slug), 'examples', 'Demo'),
    title: `${name}: an Automata demo`,
    picture: { address: `/examples/${slug}.png`, alt: name },
  })),
  unlisted('/404.html', 'Page not found', 'This page does not exist.', plain.missing),
  unlisted('/privacy/', 'Privacy', 'How we keep your email.', plain.privacy),
  waitlist('/waitlist/left/', "You're off the list", "You're off the list.", plain.left),
  waitlist('/waitlist/confirm/', 'Join the list', 'One tap to join.', plain.confirm),
  waitlist('/waitlist/link-expired/', 'Link expired', 'This link has expired.', plain.linkExpired),
  waitlist('/waitlist/joined/', "You're on the list", "You're on the list.", plain.joined),
  waitlist('/waitlist/leave/', 'Leave the list', 'Leave the list?', plain.leave),
]
