import { EXAMPLES } from '../examples/list.ts'
import type { SiteFacts } from '../facts/site-facts.ts'
import { written } from './docs/guides.ts'
import { docs, guidePage } from './docs/render.ts'
import { example, home } from './home.ts'
import { agents } from './pages/agents.ts'
import { api } from './pages/api.ts'
import { proof } from './pages/proof.ts'
import { start } from './pages/start.ts'
export interface Route {
  path: string
  file: string
  title: string
  description: string
  current: 'examples' | 'start' | 'proof' | 'api' | 'agents' | 'docs' | null
  picture: { address: string; alt: string; width?: number; height?: number }
  main(facts: SiteFacts): string
  listed: { kind: 'Page' | 'Doc' | 'Example'; title: string; detail: string } | null
}
function page(
  path: string,
  title: string,
  description: string,
  main: Route['main'],
  current: Route['current'] = null,
): Route {
  return {
    path,
    title,
    description,
    main,
    current,
    file: path.slice(1) + (path.endsWith('/') ? 'index.html' : ''),
    picture: {
      address: '/share.png',
      width: 1200,
      height: 630,
      alt: 'Automata Framework. Finish the game your agent started.',
    },
    listed:
      current || path === '/'
        ? { kind: current === 'examples' ? 'Example' : 'Page', title, detail: description }
        : null,
  }
}
export const ROUTES: Route[] = [
  page('/', 'Automata Framework', 'Finish the game your agent started.', (facts) => home(facts)),
  page(
    '/start/',
    'Quick start: Automata Framework',
    'From nothing to a game you can change.',
    () => start(),
    'start',
  ),
  page('/proof/', 'Proof: Automata Framework', 'Numbers you can check.', proof, 'proof'),
  page('/api/', 'API reference: Automata Framework', 'Every name, by package.', api, 'api'),
  page(
    '/agents/',
    'Agents and skills: Automata Framework',
    'Rules, skills and tools for a coding agent.',
    agents,
    'agents',
  ),
  page('/docs/', 'Docs: Automata Framework', 'Short guides in plain words.', docs, 'docs'),
  ...written.map((guide) => ({
    ...page(
      `/docs/${guide.slug}/`,
      `${guide.title}: Automata Framework`,
      guide.line,
      () => guidePage(guide),
      'docs',
    ),
    listed: { kind: 'Doc' as const, title: guide.title, detail: guide.line },
  })),
  ...EXAMPLES.map(({ slug, name, line }) => ({
    ...page(
      `/examples/${slug}/`,
      `${name}: an Automata example`,
      line,
      (facts) => example(facts, slug),
      'examples',
    ),
    picture: { address: `/examples/${slug}.png`, alt: name },
  })),
  page(
    '/404.html',
    'Page not found: Automata Framework',
    'This page does not exist.',
    () => `<main class="wrap prose">
      <h1>This page does not exist.</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <a class="btn" href="/">Go to the home page</a>
    </main>`,
  ),
  page(
    '/privacy/',
    'Privacy: Automata Framework',
    'How we keep your email.',
    () => `<main class="wrap prose">
      <h1>How we keep your email.</h1><p>We no longer take new sign-ups. If you joined before, everything below still holds, and the leave link in any email from us still works.</p>
      <p>Short and plain, because it should be.</p>

      <h2>Who we are</h2>
      <p>Team Automata, the people making Automata Framework. Write to us at
        <!-- Cloudflare's email obfuscation would swap this link for a script-decoded placeholder; these markers keep it plain. -->
        <!--email_off--><a href="mailto:hello@automataframework.com">hello@automataframework.com</a><!--/email_off-->.</p>

      <h2>What we keep</h2>
      <ul>
        <li>Your email address.</li>
        <li>The editor you'd use first, if you picked one.</li>
        <li>When you joined.</li>
        <li>To stop floods of fake sign-ups: a scrambled code made from your internet address. It can't be turned back
          into the address, and we delete it the next day.</li>
      </ul>

      <h2>Why</h2>
      <p>To tell you when Automata Framework is ready, and to count which editor people want first. We only keep it
        because you asked us to, and you can change your mind at any time.</p>

      <h2>Where</h2>
      <p>With Cloudflare, which runs this site, stores the list and sends our emails. Their servers may be outside your
        country.</p>

      <h2>How long</h2>
      <p>Until you leave the list. If you never tap the link in our first email, we delete your address within 7
        days.</p>

      <h2>What we never do</h2>
      <p>Sell it, share it, or use it for ads. This site has no tracking and sets no cookies.</p>

      <h2>How to leave</h2>
      <p>Tap "Leave the list" in any email from us, and your address is deleted straight away. Or write to us, and we'll
        delete it, or tell you what we hold about you.</p>

      <p class="aside">Last changed 27 November 2026.</p>
    </main>`,
  ),
  page(
    '/waitlist/left/',
    "You're off the list: Automata Framework",
    "You're off the list.",
    () => `<main class="wrap prose">
      <h1>You're off the list.</h1>
      <p>We've deleted your email. You won't hear from us again.</p>
      <a class="btn" href="/">Back to the home page</a>
    </main>`,
  ),
  page(
    '/waitlist/confirm/',
    'Join the list: Automata Framework',
    'One tap to join.',
    () => `<main class="wrap prose">
      <h1>One tap to join.</h1>
      <p>Confirm it's you, and you're on the list.</p>
      <form method="post" action="/api/waitlist/confirm">
        <input type="hidden" name="t" value="" />
        <button class="btn" type="submit">Yes, add me</button>
      </form>
    </main>`,
  ),
  page(
    '/waitlist/link-expired/',
    'Link expired: Automata Framework',
    'This link has expired.',
    () => `<main class="wrap prose">
      <h1>This link has expired.</h1>
      <p>Each link works once, for two days.</p>
      <a class="btn" href="/">Back to the home page</a>
    </main>`,
  ),
  page(
    '/waitlist/joined/',
    "You're on the list: Automata Framework",
    "You're on the list.",
    () => `<main class="wrap prose">
      <h1>You're on the list.</h1>
      <p>We'll write when the first editor is ready. Thank you.</p>
      <a class="btn" href="/">Back to the home page</a>
    </main>`,
  ),
  page(
    '/waitlist/leave/',
    'Leave the list: Automata Framework',
    'Leave the list?',
    () => `<main class="wrap prose">
      <h1>Leave the list?</h1>
      <p>We'll delete your email straight away.</p>
      <form method="post" action="/api/waitlist/leave">
        <input type="hidden" name="t" value="" />
        <button class="btn" type="submit">Take me off the list</button>
      </form>
    </main>`,
  ),
]
