# Site revival: the old site's parts, the new look, and pages that prove what they say

Written 2026-12-19. Stage 1 (Spec) for the Automata Framework website. It is ready to plan and build.

The owner approved the rev-2 mockups on 2026-12-19, after the design review passed them (verdict PASS, with two
build gates, B1 and B2, and nine polish notes). This spec turns that approval into four build units. The approved
decisions are recorded in [owner rules](../../owner-rules.md) under 2026-12-19.

It replaces the coming-soon home page and the waitlist form. It builds on the examples block and the
`/examples/<slug>/` pages, which stay. The archived
[sales site spec](../archive/2026-11-29/specs/2026-11-14-sales-site-design.md) is history; where the two differ,
this one wins.

## Goal

A visitor who makes games with a coding agent lands on the site, plays a real example in the first screen, reads
what works today and what does not, and has one thing to press: **Start**. Every number and every "Works today"
on the site is read from the toolkit, and the build fails when one stops being true.

The smallest change that meets it: keep the static Vite build and the examples block, add one page registry that
renders every page from shared parts, add one checked-in facts file with a script that refreshes it, and remove the
waitlist's way in.

## Approved scope and decisions

| # | Decision | Where it lands |
|---|---|---|
| D1 | One site: the old site's sections, the `#112F2C` ground with Fraunces and Onest, updated copy, and the examples list in place of the hero | SR-1 |
| D2 | The waitlist is cut from every page, the top bar and the footer. **Start**, which goes to `/start/`, is the one gold action | SR-1 |
| D3 | Feature 1: a smooth wheel with the `lenis` package at `lerp: 0.25`, a focus handoff for links to a place on the page, and no smoothing under reduced motion. The owner approved the `lenis` dependency | SR-1 |
| D4 | Feature 2: "Works today" stamps land as they scroll into view | SR-1 |
| D5 | Feature 4: facts read from the toolkit, claims gated by proofs, and an API page checked against real exports | SR-1 (facts, claims), SR-2 (API) |
| D6 | Feature 6: `share.png`, 1200 by 630, and one `og:image` on every page | SR-1 |
| D7 | Pages: `/`, `/start/`, `/api/`, `/agents/`, `/docs/`, `/docs/overview/`, `/proof/`, `/examples/<slug>/`, `/llms.txt`, `/llms-full.txt`, and a search dialog on every page | SR-1 to SR-3 |
| D8 | B1: an unwritten guide is a `Soon` card nobody can press, and search does not know it until it is written | SR-3 |
| D9 | B2: on a phone the example's frame has the game's own shape, so the game fills the width and its words stay readable | SR-1 |
| D10 | Guide order: Determinism & Replay, Agent Rules & Skills, FAQ, Mobile & Accessibility Shell, Capabilities & MIT License, then the five "From …" guides | SR-4, then later |
| D11 | Every polish note from the rev-2 review is built (the list is in "Review notes folded in") | SR-1 to SR-3 |
| D12 | The site builds in GitHub CI with no sibling repository checked out | SR-1 |

Three things this approval does **not** cover, each still the owner's to give:

- **Going live.** The live site stays frozen. Merging a unit updates the private preview only. A live deploy needs
  the owner's explicit approval, as [AGENTS.md](../../../AGENTS.md) says.
- **The stored sign-ups.** Nothing here deletes, exports or emails the addresses already on the list. See
  "The waitlist cut".
- **Workflow changes.** No file under `.github/workflows/` changes in any unit.

## What does not change

- The stack: TypeScript, Vite, a static build in `dist/`, Cloudflare Pages, the preview Worker. No page framework and
  no Markdown parser are added. `lenis` is the only new dependency.
- The examples block's behaviour: every pick is a link to that example's own page, the frame comes from
  `EXAMPLES_HOST`, and the multiplayer layouts stay as they are.
- Addresses end in a slash (`/start/`), as `/examples/<slug>/` and `/privacy/` do today. Cloudflare Pages and the
  preview Worker both send `/start` to `/start/`.
- The three browser projects, the PR and main CI split, `gate`, and `commit-authors`.

## Architecture

### One registry of pages

Today each HTML file repeats the top bar and footer by hand. With about thirty pages that cannot hold, so one table
owns every page.

```ts
// src/site/routes.ts
type NavName = 'examples' | 'docs' | 'api' | 'agents' | 'proof' | 'start'

interface Route {
  /** The address: '/', '/start/', '/docs/overview/', '/privacy/', '/waitlist/left/', '/404.html'. */
  path: string
  /** The HTML shell Vite builds, such as 'start/index.html' or '404.html'. */
  file: string
  title: string
  description: string
  /** Which top bar item is marked current, if any. */
  current: NavName | null
  /** The picture a link preview shows. Example pages keep their own. */
  picture: { address: string; width?: number; height?: number; alt: string }
  /** The page's `<main>`, as HTML. */
  main(facts: Facts): string
  /** How search and llms.txt name the page. Null keeps it out of both. */
  listed: { kind: 'Page' | 'Doc' | 'Example'; title: string; detail: string } | null
}

export const ROUTES: Route[]
```

Each route has a small HTML shell with four marks: `<!-- site:head -->`, `<!-- site:top -->`, `<!-- site:main -->`
and `<!-- site:foot -->`. One Vite plugin, `site`, fills them from the route whose `file` matches. It replaces the
`examples` plugin, whose two marks (`<!-- examples -->`, `<!-- examples:head -->`) go away.

**Every HTML page the site builds is a route, with no exception.** That includes `404.html`, `privacy/index.html`
and the five kept waitlist pages (`waitlist/{confirm,joined,link-expired,leave,left}/index.html`). Those seven are
registered with `current: null` and `listed: null`, so they get the same top bar, footer and head tags from the same
plugin, and stay out of search and `llms.txt`. Their `main` is the words they hold today (the privacy page's text,
the waitlist pages' forms and messages, with the token placeholders the functions fill left as they are). The Vite
`input` list is built from `ROUTES` and nothing else, so a page cannot exist in one place and not the other, and no
test needs a list of pages that are let off.

Rules the architecture tests hold (see "Architecture tests"):

- `src/site/**` outside `client/` is pure: strings in, strings out. No `node:` imports, no `document`, no `window`.
- `src/site/client/**` is the only code that runs in a browser. It imports nothing from `src/facts/` except the
  search index.
- `src/site/**` never imports `src/waitlist/**`, and the reverse.
- `src/facts/**` imports nothing from `src/site/**`.

### Folders

```
src/facts/            facts.json, its type, the reader (read.ts), the proofs, the claims, the export reader
src/site/routes.ts    the registry
src/site/chrome.ts    head tags, top bar, footer, search dialog, icons, the code panel
src/site/home.ts      the home page's sections
src/site/pages/       start.ts, api.ts, agents.ts, proof.ts
src/site/docs/        guides.ts (the list), render.ts, one file per written guide
src/site/llms.ts      llms.txt and llms-full.txt
src/site/search.ts    the search index, built from ROUTES, the guides and the API list
src/site/share.ts     the share picture's page and its words
src/site/client/      main.ts, smooth.ts, stamps.ts, search.ts, api-filter.ts
src/examples/         list.ts and block.ts, as today, plus the phone frame shape
src/styles.css        imports src/styles/*.css, one file per part, none over 400 lines
```

`src/styles.css` is 704 lines today and the new look adds about 400. It is split by part (`base`, `chrome`,
`examples`, `home`, `pages`, `docs`, `search`, `waitlist-pages`) so no file grows past what a person can read at once.

### Scripts and the safety header

The site runs no scripts today, and its header says `script-src 'none'`. The smooth wheel, the stamps, search and
the API filter need script, so the header changes in exactly one place:

- `script-src 'none'` becomes `script-src 'self'`.
- Nothing else changes: `connect-src 'none'`, `style-src 'self'`, `img-src 'self'`, `font-src 'self'`,
  `frame-src` (the examples' one address), `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'self'`.

So the client code is one module, `src/site/client/main.ts`, loaded with `<script type="module">` and bundled by
Vite to a file on the site's own address. There is no inline script and no inline `style` attribute anywhere. The
search index is imported into that bundle at build time, so the page fetches nothing.

**Every page works with scripts off.** The top bar's phone menu is a `<details>`. The file tabs on the home page are
radio buttons. The API page shows every name. The stamps are simply there. The search buttons and the API filter are
rendered `hidden` and shown by the script, so a visitor never meets a button that does nothing.

### The facts

`src/facts/facts.json` is checked in. It holds only what the site cannot read from its own repository:

```ts
// src/facts/facts.ts
interface Facts {
  sources: {
    /** Full commits on each repository's main. */
    framework: string
    examples: string
    /** The published version of each package, and the registry's integrity for it. */
    npm: Record<string, { version: string; integrity: string }>
  }
  /** Every example folder on Examples main, with its name and its game's size. */
  examplesInRepository: { slug: string; name: string; size: [number, number] }[]
  languages: string[]
  packages: {
    folder: string
    name: string
    description: string
    license: string
    bin: string[]
    /** Each entry point with the names it exports: at the recorded commit, and in the published version. */
    entries: { path: string; atCommit: string[]; published: string[] }[]
  }[]
  extensions: string[]
  commands: string[]
  mcpTools: string[]
  skills: { name: string; use: string }[]
  mcp: boolean
  featureRows: number
  featureGroups: number
  frameworkEngines: string[]
  /** The two real files the home page shows part of, whole, so a shown line can be checked. */
  shownFiles: Record<string, string>
}
```

What the site can read from itself is never stored, so it cannot go stale: the live examples come from
`src/examples/list.ts`, and the site's engines from `src/site/engines.ts` (the `ENGINES` list moves there from
`playwright.config.ts`, which imports it). `siteFacts(facts)` joins the two and works out the rest, such as the
examples still to come (in the repository, not in the list).

**Refreshing.** The reader lands in SR-1, with the first `facts.json`, so no checked-in facts ever come from a
hand-run script or hold a path on anyone's machine. `pnpm facts:refresh` (`scripts/refresh-facts.ts`) rewrites the
file:

1. It clones `https://github.com/AutomataFramework/AutomataFramework` and
   `https://github.com/AutomataFramework/AutomataFrameworkExamples` at `main` into the system's temporary folder.
   It never reads or writes a sibling folder on the machine, so a local branch or an unsaved change cannot leak in.
   `--framework <folder>` and `--examples <folder>` read a local clone instead, through `git show` at the commit
   `--ref` names (`origin/main` unless told otherwise), for working offline. The working tree is never read.
2. It reads the packages' `package.json` files, the shell's message files, the starter's scripts, skills and tools
   file, the feature map and the toolkit's test settings.
3. For each package entry point it reads the exported names from the TypeScript source at that commit, and from the
   type declarations in the published package (`npm pack <name>@<version>`). One reader, `exportedNames`, does both:
   it follows `export { … } from`, `export * from`, `export type`, and `export` on a declaration, through relative
   files only. It fails loudly on a form it does not know, so a missed name is never silent.
4. It writes the file with sorted keys and no date, so the same sources always give the same bytes.

`pnpm facts:check` runs the same read at the commits and versions the file records and fails if one byte differs. It
needs the network, so it is run by the builder and the reviewer before a pull request and before any live deploy, and
is named in the commit's `Checked:` trailer. It is not a CI step.

**The reader is tested with no network.** It takes its sources through one small port:

```ts
// src/facts/read.ts
interface Sources {
  commit(repository: 'framework' | 'examples'): string
  list(repository: 'framework' | 'examples', folder: string): string[]
  read(repository: 'framework' | 'examples', path: string): string
  /** The published version of a package, its integrity, and its type declaration files by path. */
  published(name: string): { version: string; integrity: string; files: Record<string, string> }
}
export function readFacts(sources: Sources): Facts
```

`scripts/refresh-facts.ts` wires the port to git and npm. `tests/facts/refresh.test.ts` wires it two ways, both
offline: to small fixture trees under `tests/fixtures/facts/` held in memory (a tiny toolkit, a tiny examples
repository and one package's declaration files), and, for the git half, to a repository the test makes in the
system's temporary folder with `git init` and one commit of those fixtures, read back through `--ref HEAD`. It checks
that the same fixtures give the same bytes twice, and that changing one fixture file changes exactly the field it
feeds. The npm half (`npm pack`) is the only part with no offline test; `pnpm facts:check` covers it.

**In CI, with no sibling checked out and no network**, the checks that matter still run, because they need only the
checked-in file:

- `pnpm test:node` checks the file's shape, that every proof holds, that every API entry is exported, and the rest
  of "Architecture tests".
- `pnpm build` runs the same proofs in the `site` plugin and throws, so `gate` goes red and nothing is deployed.

A stale file is not a lie: `/proof/` prints the toolkit commit the facts were read at, as a link to that commit. The
refresh is due before each unit's pull request and before any live deploy.

### Claims and proofs

```ts
// src/facts/claims.ts
type Claim =
  | { title: string; line: string; state: 'works'; proof: ProofName }
  | { title: string; line: string; state: 'building' }

// src/facts/proofs.ts: each answers undefined when it holds, or says in plain words what is missing.
const PROOFS: Record<ProofName, (facts: SiteFacts) => string | undefined>
```

A "Works today" claim with no proof does not type-check. A proof that does not hold fails the build with a sentence
such as: `The claim "Play together" is stamped "Works today", but its proof (plays-together) does not hold: these
examples are not live on the site: play-online.`

The nine claims and seven proofs are the mockup's, word for word:

| Claim | State | Proof | The proof holds when |
|---|---|---|---|
| Your agent can't quietly break your game | works | `same-ending-everywhere` | the toolkit checks in Node, Chromium and WebKit; the site checks in Firefox; Record and replay is live |
| The part after the demo comes built in | works | `the-page-around-is-built-in` | the shell has six languages; four named examples are live |
| Play it with anything | works | `plays-with-anything` | Move with anything is live |
| Play together | works | `plays-together` | the rooms package exists; Play together and Play online are live |
| Replays and saved captures | works | `replays-and-captures` | the starter has `record`, `replay` and `shot`; Record and replay is live |
| Extensions and a HUD that changes | works | `extensions-are-opt-in` | the extensions package lists at least one feature |
| Built for agents | works | `skills-ship-with-the-starter` | the starter has four skills and its tools file |
| Change it yourself, without another prompt | building | none | |
| 3D games | building | none | |

The API page is gated the same way. Each entry names its package and entry point, and the build fails unless the
name is in **both** `atCommit` and `published` for that entry: a name on main that a person cannot yet install is not
listed. Command entries (`automata check`) are checked against `commands`, and MCP tool names against `mcpTools`.

## The pages

The mockups are the reference for layout, spacing and words. SR-1 copies the approved boards into
`docs/superpowers/mockups/2026-12-19-site-revival/` (the PNG boards and `report.json` only, after a check that no
private name or local path is in them), so a reviewer on GitHub can compare. This section lists what each page holds
and where the build differs from the mockup on purpose.

### Shared parts

- **Top bar**, sticky. The wordmark, then Examples (`/#examples`), Docs (`/docs/`), API (`/api/`), Agents
  (`/agents/`) and **Proof** (`/proof/`), then search, GitHub and the gold Start button (`/start/`). On the home page
  Examples is a link to a place on the same page, so it scrolls and hands over focus as "Motion" says. Below 720 px the five links fold into a menu, and the bar is the wordmark, search, Start and the menu
  button. The menu lists Start, the five pages and GitHub, each row at least 44 px tall.
- **Current page.** `aria-current="page"` is on Examples for `/examples/*`, Docs for `/docs/*`, API, Agents, Proof on
  `/proof/`, and on the Start button on `/start/`. The home page marks none.
- **Footer.** Four columns: Make, Read, Look inside, About. About holds What works today, Privacy and Font licences.
  No waitlist link.
- **Head tags** on every page: one each of `title`, `description`, `og:type`, `og:title`, `og:description`, `og:url`,
  `og:image`, `og:image:alt`, and `twitter:card` set to `summary_large_image`. Every page but an example's points
  `og:image` at `https://automataframework.com/share.png` with `og:image:width` 1200 and `og:image:height` 630.
  **An example page keeps its own picture** (`/examples/<slug>.png`), as today: a shared link to an example should
  show that example. This is the one place the build differs from the mockup's head tags.
- **Search dialog.** A `<dialog>` opened by the search button or by ⌘K (Ctrl K elsewhere; the key hint shows the
  right one). The index holds Pages, written Docs, live Examples and API entries. Typing filters to entries that
  contain every word, in the registry's order, six at most. ↑ and ↓ move, Enter opens, Esc closes, and focus goes
  back to the button that opened it. The row of key hints is hidden where there is no hover or the pointer is coarse.
  With no match it says "Nothing matches. Try a shorter word."
- **Code panels** scroll sideways inside themselves, can be reached with Tab, and show a 24 px fade on the right edge
  while more lies that way. The fade is gone at the end.
- **Text tones, one rule for every page.** Headings, `strong`, code and row heads use the words colour. Running text
  (ledes, sub lines, paragraphs, list items) uses the quiet colour. Links and actions use the touch colour.

### `/` Home

In order: the intro (the "Being built" tag, "Finish the game your agent started.", the lede, Quick start and Follow
on GitHub), the examples block with the first example running, the numbers band, Built for agents (two real files),
Built in, Checks, Where it stands (the nine claims), and the closing with `npm create automata my-game`.

- The examples list gains a last group, **Coming next**: each example in the repository that is not live, as a row
  nobody can press, with the `Soon` tag. Its names come from the facts.
- The numbers band is worked out, never typed: live examples, examples still to come, languages, and places checked
  (the toolkit's engines plus Firefox).
- The two files shown (`hud.json` and `rules.json` from the Game rules example) are real. Each line shown must be a
  line of the real file in `shownFiles`, and "Read the whole file" goes to it on GitHub.
- "Built in" rows link to their example, or carry the `Soon` tag when there is none.
- At 640 by 360 the lede sits under the claim, in the same column.
- The line under the picked example reads "Want to make one like this? Start with one command", and goes to `/start/`.
- The preview line ("It is a preview, so formats may change.") is beside every place the command is shown.

### `/examples/<slug>/`

The examples block with that example picked and its name as the `h1`, then a short closing with the command, Quick
start and What works today.

**The phone frame (B2).** The mockup's phone board drew a still 16 by 9 picture inside a frame 80% of the screen
tall, which is where the black bars and the tiny words came from. The real frame holds a running game, so B2 is
measured on the real example, not on the picture:

- `Example` gains `phoneFrame: 'picture' | 'tall'`. With `'picture'`, on a screen under 720 px wide the frame is the
  example's bar (52 px), the game at its own shape (its `size` from the facts, at the frame's width), and its controls
  strip (96 px). With `'tall'`, it is today's rule: 80% of the screen, never past it. Sideways phones keep today's
  rule in both cases.
- SR-1 first measures all fifteen examples at 360 by 640 in the real frame and puts the table in the pull request:
  the game box, the drawn picture inside it, the smallest HUD text size, and whether every menu action is whole.
  Each example then gets the shape that passes. `'tall'` is for a game that fills whatever box it gets and uses the
  room (Wide world, and the multiplayer examples with their join screen).
- If no frame shape passes for an example, the fault is in the example or the shell, not the frame. That example is
  fixed in its own repository first; SR-1 does not merge with a failing example unless the owner says so in writing.

### `/start/`

Four steps, each with words on one side and a panel on the other: Make it, Play it then change a file, Ask your
agent for the first change, Check it before you trust it. Then "Keep going." Every command shown is in the facts'
`commands` or is `npm create automata`, and every file path shown exists in the starter at the recorded commit.

### `/api/`

"Every name, by package." A filter box, one chip per package, a count ("47 names shown"), and each package's names
with one plain line each. The chips are one row that scrolls sideways on a phone, so the first name is in the first
screen. The filter box's placeholder is at least 4.5 to 1 against its ground. Each name has its own address
(`/api/#startGame`), which search uses. The page says it lists selected names and that formats may change.

### `/agents/`

The starter's skills (from the facts), the tools table (command, MCP tool, when to use it), what `automata check`
catches, and two cards for `/llms.txt` and `/llms-full.txt`.

`/llms.txt` is a short map: Start, Docs (written guides only), API reference by package, Examples, Proof.
`/llms-full.txt` adds every written guide and the whole reference as plain text. Both are written by the build from
the same registry, guides and API list as the pages, so they cannot disagree with the site.

### `/docs/` and `/docs/<slug>/`

```ts
// src/site/docs/guides.ts
type Guide =
  | { slug: string; title: string; line: string; group: string; state: 'soon' }
  | { slug: string; title: string; line: string; group: string; state: 'written'; body: Section[] }
```

A `soon` guide has no body, so it has no page, no route, no search entry and no line in `llms.txt`. Those four come
only from `written` guides, which is what makes B1 hold by construction, not by care.

- The hub shows five groups of cards. A written guide is a link. A `soon` guide is a card that is not a link and not
  a Tab stop, with the same dashed `Soon` tag as "Built in", and `aria-disabled="true"`. Quick Start's card goes to
  `/start/`.
- A guide page has the list of docs at the side (folded under "All docs" on a phone), the guide, and "On this page".
  In the side list a `soon` guide is plain text with the `Soon` tag.
- A guide's body is data: sections of paragraphs, lists and code panels. `api('startGame')` and
  `command('replay')` mark a name inside a guide, and the build fails if the facts do not have it. One renderer
  makes the page, and another makes the plain text for `/llms-full.txt`.
- SR-3 ships Overview as the one written guide and ten `soon` cards. SR-4 writes five more.

### `/proof/`

"Numbers you can check." A facts table (fact, today's value, where it is read from), the toolkit commit as a link,
the claims ledger (each claim, its proof's name, and "Holds" or "Being built"), and the eight packages with one line
each. The art package's line is the site's own plain words, "turns AI-made pictures into clean pixel art with a small
fixed set of colours": no page says "DUEL". The licence line (MIT, with the art package's own licence named) is read
from the facts.

### `share.png`

`public/share.png` is checked in, 1200 by 630. `pnpm share:picture` (`scripts/share-picture.ts`) draws it, with no
server and no file added to `dist/`:

1. It runs `pnpm build`, so the built style file and fonts are in `dist/`.
2. It calls `sharePage(facts)` from `src/site/share.ts`, which gives the page as a string. Its style link is the
   built style file's address, read from the built home page.
3. It opens Chromium through Playwright at 1200 by 630 and routes every request itself (`page.route`): the address
   `/share/` is answered with that string, every other address with the file of that name in `dist/`, and anything
   else is refused. So the picture is drawn from exactly what the site serves.
4. It waits for both fonts, saves the screenshot to `public/share.png`, and closes.

It also writes the words on the picture to `src/facts/share.json`. A Node test compares that file with the
words `share.ts` would draw from today's facts, so a changed example count says "run `pnpm share:picture`" before a
stale picture can merge. The share page itself is not built into `dist/`.

## Motion

**The smooth wheel.** `src/site/client/smooth.ts` uses `lenis`, pinned to an exact version, with `lerp: 0.25` and the
wheel only. Touch scrolling stays the browser's own. The builder reads the pinned version's own documentation for
the option names; what must be true is below.

- Under `prefers-reduced-motion: reduce`, `lenis` is never made, and the browser scrolls natively. If the setting
  changes while the page is open, the page follows it.
- The wheel is left alone over the search dialog, a code panel, a table that scrolls, and the row of example names;
  with Ctrl held (zoom); and when it is mostly sideways.
- **Focus handoff.** A link to a place on the same page scrolls there, stops with the place 16 px under the sticky
  bar, moves keyboard focus to it, and puts the place in the address. With reduced motion it jumps at once and still
  hands over focus. Back returns to where the visitor was.
- `lenis` must add no inline style the safety header would block. The journeys' watch for console errors proves it.

**The stamps.** `src/site/client/stamps.ts`: a "Works today" stamp starts `waiting` and becomes `landed` when 90% of
it is in view, once. The landing is a 240 ms scale and turn in CSS. With reduced motion, with scripts off, or
without `IntersectionObserver`, every stamp is simply there from the start.

## The waitlist cut

**What a visitor sees:** no form, no "Join waitlist", no link to one, on any page.

**What must keep working:** people already on the list were promised they could leave at any time, and every email
they hold has a leave link and a one-click unsubscribe. Those keep working. A confirm link, good for 48 hours, also
still works. So the cut removes the way **in** and keeps the way **out**.

| Part | What happens | Why |
|---|---|---|
| `index.html` join section, the block's "Put your name on the waitlist" line | Removed | D2 |
| `functions/api/waitlist/index.ts` (the join post) | Removed | No form posts to it. A live address that sends mail with no page in front of it is only a risk |
| `src/waitlist/`: `join`, `unsent`, the limits, the address and editor parsing, the confirmation email | Removed | Only the join used them. `knip` proves nothing else did |
| `src/waitlist/site.ts` | `postJoin` is removed. `postConfirm`, `postLeave`, `getConfirm` and `getLeave` are kept as they are | The four kept functions call them |
| `src/waitlist/`: `confirm`, `canConfirm`, `leave`, `cleanUp`, tokens, headers, `db.ts`, `env.ts` | Kept. `env.ts` loses `MAILER`, `WAITLIST_SENDER_POSTS` and `WAITLIST_DAILY_POSTS` | Leave, confirm and the daily clean-up |
| `src/waitlist/rules.ts` | Removed. `WAITING_FOR` and `dayOf` move into `src/waitlist/store.ts`, beside `cleanUp`, their one user. `CONFIRM_FOR` is deleted with `join`, the only code that wrote an expiry; `canConfirm` and `confirm` go on comparing the stored `confirm_expires` with the time now. `RESEND_AFTER`, the limits and the parsers are deleted | Nothing kept uses them |
| `src/waitlist/message.ts` | Removed. `SENDER` goes with it, and the mailer's sender test with the `send_email` binding | Nothing sends mail |
| `functions/waitlist/{confirm,leave}.ts`, `functions/api/waitlist/{confirm,leave}.ts` | Kept | The links in emails already sent |
| `waitlist/{confirm,joined,link-expired,leave,left}/` pages | Kept, with the new top bar and footer | Where those links land |
| `waitlist/{check-email,try-again,busy}/` pages | Removed | Only the join led to them |
| `migrations/0001_signups.sql` | **Untouched** | Migration history is never rewritten. No new migration: the tables stay as they are |
| `wrangler.toml` | The `DB` binding stays. The `MAILER` service binding goes | The site no longer sends mail |
| `mailer/` | Kept as the clean-up Worker, same name. Its `send` method and `send_email` binding go | Nothing calls `send`. The daily clean-up still deletes rows that never confirmed |
| `public/_headers` `/waitlist/*` block | Kept | The kept pages hold tokens |
| `privacy/index.html` | Kept. One sentence is added at the top: "We no longer take new sign-ups. If you joined before, everything below still holds, and the leave link in any email from us still works." | The stored addresses are still stored |

**Why CI, the deploy and wrangler stay green with no workflow change:**

- `ci.yml` runs the same six `pnpm` steps and the same journeys line, so `tests/ci-gate.test.ts` passes unchanged.
- `site.yml` still applies migrations (none new, so it does nothing), deploys the mailer (`mailer/wrangler.toml`
  still exists) and deploys the pages.
- `playwright.config.ts` starts one local server, not two: the pages with a fresh local database. The mailer's local
  server goes, since the site no longer talks to it.
- The leave and confirm journeys no longer start from the form. The local database is seeded from
  `tests/fixtures/waitlist-seed.sql`, which holds **four rows for each browser project**, twelve in all, each with
  its own address and fixed test tokens:

  | Row | State | Used by |
  |---|---|---|
  | confirm | `waiting`, `confirm_expires` one hour ahead | "a confirm link still confirms" |
  | expired confirm | `waiting`, `confirm_expires` one hour ago, `created_at` one day ago | "an old one says it expired" |
  | leave | `joined` | "a leave link still takes an address off the list" |
  | one-click | `joined` | "a mail app's one-click unsubscribe" |

  Every time in the seed is worked out from the database's own clock (`unixepoch() * 1000`, since the store keeps
  milliseconds), never typed, so the rows are fresh whenever the seed runs and the clean-up never eats them.
- **The seed can run any number of times.** It first deletes its own twelve addresses, then inserts them, so a row
  a past run confirmed or removed comes back as new. Playwright's `globalSetup` applies it before every run with
  `wrangler d1 execute automata-waitlist --local --persist-to .wrangler/journeys --file …`, whether the local server
  was just started or is being reused (`reuseExistingServer`). The unit is done only when `pnpm test:journeys` passes
  twice in a row against one running server. If the running server turns out not to see the write, the pages server
  alone gets `reuseExistingServer: false`, and that is noted in `playwright.config.ts`.
- A Node test checks that each hash in the seed is the hash of its token, that there are four rows for each name in
  `ENGINES`, and that the file types no time.
- `tests/waitlist/` keeps the tests for what is kept (`store` for confirm, leave and clean-up, `tokens`, `headers`,
  `config`) and loses the tests for what is removed (`rules`, `message`, the join cases in `store`).

**Not decided, and not touched:** whether to delete the stored addresses or to write to them. Both act on real data
and real mail, so both are the owner's call. Until then the rows stay, the clean-up runs, and nobody is emailed.

## Review notes folded in

| Note | What the build does | Unit |
|---|---|---|
| B1 unwritten guides look live | `soon` guides are not links, not Tab stops, not in search, not in `llms.txt` | SR-3 |
| B2 phone frame letterboxes | The frame takes the game's shape; measured on the real example | SR-1 |
| 1 Proof missing from the computer bar; no current item on `/proof/` and `/start/` | `/start/` marks the Start button. Proof is the fifth link at every size and `/proof/` marks it | SR-1 (`/start/`), SR-2 (Proof, when `/proof/` lands) |
| 2 Phone code blocks clip with no cue | A right-edge fade while there is more to scroll | SR-1 |
| 3 Docs Overview flips the text tones | One tone rule for every page | SR-1 (rule), SR-3 (page) |
| 4 "Esc to close" on a phone | Key hints hidden on touch | SR-3 |
| 5 API chips push results down on a phone | One sideways row of chips | SR-2 |
| 6 Landscape lede floats | The lede sits under the claim at 640 by 360 | SR-1 |
| 7 API placeholder too dim | At least 4.5 to 1, checked by a journey | SR-2 |
| 8 Stale waitlist comment in the CSS | Deleted; a test keeps the word out of the site's styles | SR-1 |
| 9 The menu lists Start again | Kept, as the review allowed | SR-1 |
| "DUEL palette" means nothing to a visitor | The site's own plain line for the art package | SR-2 |

## Build units

Each unit is one pull request that leaves `main` whole: every page that is linked exists, and every check is green.
They are built in order. Each ends with the local checks in [AGENTS.md](../../../AGENTS.md), all three browser
projects run locally, screenshots of each changed page at 360 by 640, 640 by 360, 820 by 1180 and 1280 by 720 beside
its approved board, and a review under [REVIEW.md](../../../REVIEW.md). A difference of more than 8 px from a board,
or a missing, added or reshaped part, blocks the merge unless this spec names it.

Every new journey test gets its row in `docs/superpowers/features.md` in the same pull request, and every removed
test loses its row; `tests/docs/feature-map.test.ts` holds both.

### SR-1: the look, the bar, the home page, `/start/`, the facts reader, motion, the share picture, the waitlist cut, the phone frame

**Files added:** `src/site/routes.ts`, `chrome.ts`, `home.ts`, `share.ts`, `engines.ts`, `pages/start.ts`,
`client/main.ts`, `client/smooth.ts`, `client/stamps.ts`; `start/index.html`; `src/styles/*.css`;
`src/facts/facts.json`, `facts.ts`, `read.ts`, `exported-names.ts`, `site-facts.ts`, `claims.ts`, `proofs.ts`;
`scripts/refresh-facts.ts`; `scripts/share-picture.ts`; `public/share.png`; `src/facts/share.json`;
`tests/architecture/*.test.ts`; `tests/facts/facts.test.ts`, `proofs.test.ts`, `exported-names.test.ts`,
`refresh.test.ts`; `tests/fixtures/facts/`; `tests/site/chrome.test.ts`, `home.test.ts`, `start.test.ts`,
`claims.test.ts`, `share.test.ts`; `tests/fixtures/waitlist-seed.sql`; `tests/waitlist/seed.test.ts`;
`tests/journeys/global-setup.ts`, `nav.journey.ts`, `start.journey.ts`, `motion.journey.ts`, `share.journey.ts`;
`docs/superpowers/mockups/2026-12-19-site-revival/`.

**The first `facts.json` is the reader's own output.** It is written by `pnpm facts:refresh` in this unit, and
`pnpm facts:check` passes on it before the pull request opens. No hand-run script and no mockup file feeds it, and a
test fails if the file holds an absolute path or a home folder name.

**Files changed:** `index.html`, `404.html`, `privacy/index.html`, `examples/*/index.html`,
`waitlist/confirm/index.html`, `waitlist/joined/index.html`, `waitlist/link-expired/index.html`,
`waitlist/leave/index.html`, `waitlist/left/index.html` (each becomes a shell with the four marks);
`src/examples/list.ts`, `block.ts`; `src/styles.css`; `vite.config.ts`; `public/_headers`; `playwright.config.ts`;
`knip.json` (adds `src/site/client/main.ts` as an entry); `package.json` and `pnpm-lock.yaml` (`lenis`, exact
version, and the `share:picture`, `facts:refresh` and `facts:check` scripts); `wrangler.toml`; `mailer/`;
`src/waitlist/site.ts`, `store.ts`, `env.ts`; `tests/waitlist/store.test.ts`, `config.test.ts`;
`tests/examples/block.test.ts`; `tests/journeys/home.journey.ts`, `examples.journey.ts`, `hosting.journey.ts`,
`not-found.journey.ts`, `waitlist.journey.ts` and `tests/journeys/page.ts`; `scripts/preview.ts` and its test (the
comment no longer mentions a form); `README.md` (also how to refresh the facts), `AGENTS.md` line 4 and
`REVIEW.md`'s waitlist line (words only); `docs/superpowers/features.md`.

**Files removed:** `functions/api/waitlist/index.ts`; `waitlist/check-email/`, `waitlist/try-again/`,
`waitlist/busy/`; `src/waitlist/message.ts`, `src/waitlist/rules.ts`; `tests/waitlist/message.test.ts`,
`tests/waitlist/rules.test.ts`; `tests/journeys/waitlist-stand-ins.ts`.

**Start is live from this unit.** `/start/` is registered and built here, so the gold Start button in the bar and
the menu, "Quick start" in the intro, the closing's Quick start button, the line under the picked example, and each
example page's closing all go to a page that is there on the first day. That is D2, whole, in SR-1.

**Links to pages of later units.** `/proof/` and `/api/` land in SR-2, and `/agents/` and `/docs/` in SR-3. Until
its page is registered, a link to it is not drawn: `chrome.ts` has one function, `linkTo(path, words)`, which every
nav item, footer link and "more" line goes through, and it gives nothing for a path that is not in `ROUTES`. So in
SR-1 the bar shows Examples and Start; the footer's columns show only what exists; the home page's three "more"
lines to `/agents/` and `/proof/` and the Start page's links to `/api/`, `/docs/` and `/agents/` are left out. Each
appears by itself in the unit that registers its route, with no edit to the page that holds it. `links.test.ts`
passes in every unit with nothing let off, and a board difference caused only by such a missing link is a named
difference until SR-3.

**Journeys** (Chromium, Firefox and WebKit; small phone, tablet and computer unless a size is named):

| Test | File |
|---|---|
| the home page shows the claim, the examples with the first one running, and every section in order | `home.journey.ts` |
| the keyboard reaches every link and control on the home page, with a ring you can see | `home.journey.ts` |
| the numbers on the home page are the facts' numbers | `home.journey.ts` |
| the top bar marks the current page, and the phone menu opens every page | `nav.journey.ts` |
| Start, from the bar, the intro, the closing and an example page, opens the quick start | `nav.journey.ts` |
| the quick start gives four steps, and every command in it is a real one | `start.journey.ts` |
| the privacy page, the missing page and the kept waitlist pages have the same bar and footer as the rest | `nav.journey.ts` |
| no page shows a way onto the waitlist | `nav.journey.ts` |
| the wheel scrolls smoothly, and not at all smoothly with reduced motion | `motion.journey.ts` |
| a link to a place on the page scrolls there and hands over focus | `motion.journey.ts` |
| stamps land as they come into view, and are simply there with reduced motion | `motion.journey.ts` |
| every page works with scripts off | `motion.journey.ts` |
| the share picture is 1200 by 630 and every page names one picture | `share.journey.ts` |
| on a 360 by 640 phone every example's game fills its frame and its words stay readable | `examples.journey.ts` |
| a leave link still takes an address off the list | `waitlist.journey.ts` |
| a confirm link still confirms, and an old one says it expired | `waitlist.journey.ts` |
| a mail app's one-click unsubscribe still takes the address off the list | `waitlist.journey.ts` |
| the kept waitlist pages carry the safety headers and keep their tokens to themselves | `waitlist.journey.ts` |

The existing examples, multiplayer, hosting and not-found journeys stay, updated for the new bar and the new header.

**Done when:**

1. At 360 by 640, 640 by 360, 820 by 1180 and 1280 by 720, every home, example and Start board matches its approved
   board within 8 px, apart from the named differences (the landscape lede, the phone frame, visible game actions
   on small layouts, the real controls strip that adds 32 px on tablet, links to pages of later units,
   no “Coming next” group because all 15 examples are live, a 30 px shorter real file excerpt and
   33 px more for the example’s closing preview sentence).
   On `/start/` the Start button has `aria-current="page"`.
2. On every page and size: no text under 4.5 to 1, no target under 44 px, no sideways scroll
   (`scrollWidth <= innerWidth`), nothing past the screen's edge. This is the mockups' `report.json` audit, run by
   the journeys on the real pages.
3. No rendered page, style file or script contains "waitlist", "Join waitlist" or `#join`, apart from the kept
   `/waitlist/*` pages, the privacy page and `src/styles/waitlist-pages.css`.
4. A seeded leave link answers with the "left" page and the row is gone. A seeded confirm link marks the row joined.
   `POST /api/waitlist` answers 404 or 405.
5. One wheel notch of 100 px moves the page by more than 0 and less than 100 px in the first frame, and by 100 px
   within one second. With reduced motion it moves 100 px in the first frame. The numbers are read with a fixed
   clock so the test replays.
6. After a click on "See what works today", `document.activeElement` is the `#today` section, its top is 16 px
   (within 8) under the bar, and the address ends in `#today`.
7. `/share.png` answers 200 as `image/png`, and its header says 1200 by 630. Every route's HTML has exactly one
   `og:image`, an absolute `https://automataframework.com/` address that answers 200 in the build.
8. Every response carries the one policy, with `script-src 'self'` and no other change, and no page logs a console
   error in any engine.
9. B2, at 360 by 640 upright, for each of the fifteen examples in the real frame, before and during play: the drawn
   picture is as wide as the frame (within 2 px); no empty band taller than 8 px lies above or below it; the smallest
   HUD text is at least 12 CSS px tall; every menu action is whole inside the frame; and "Use the buttons on the
   screen" is not cut. Wide world and the multiplayer examples keep passing their existing size tests.
10. Every element that goes to `/start/` answers 200 there, and `links.test.ts` finds no `href` on any rendered
    page that is `#` or leads nowhere, with no path let off.
11. `ROUTES` holds every HTML page in the build, the missing page, the privacy page and the five kept waitlist pages
    among them, and each of those seven has the shared bar, footer and head tags, `current: null` and
    `listed: null`. The footer's Privacy link answers 200.
12. Every command shown on `/start/` is in the facts, and every file path shown exists in the starter at the
    recorded commit.
13. On a machine with no sibling repository, `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck &&
    pnpm knip && pnpm test:node && pnpm build` passes with the network off after the install.
14. `pnpm facts:refresh` run twice in a row leaves `git diff` empty. `pnpm facts:check` passes on the checked-in file
    and fails, naming the field, when one value in it is changed by hand. `facts.json` holds no absolute path.
15. A unit test for each of the seven proofs changes the facts so the proof fails and reads the plain sentence it
    gives. A build with such facts exits non-zero with that sentence.
16. `exportedNames` has a unit test for each export form it follows, and one that an unknown form throws.
17. `pnpm test:journeys` passes twice in a row against one running local server, in all three browsers.
18. `pnpm lint`, `pnpm typecheck`, `pnpm knip`, `pnpm test:node` and `pnpm build` pass.

### SR-2: `/proof/`, `/api/` and its export check, `llms.txt`

**Files added:** `src/site/pages/proof.ts`, `src/site/pages/api.ts`; `src/site/api-list.ts`; `src/site/llms.ts`;
`src/site/client/api-filter.ts`; `proof/index.html`, `api/index.html`; `tests/site/api.test.ts`, `proof.test.ts`,
`llms.test.ts`; `tests/journeys/proof.journey.ts`, `api.journey.ts`.

**Files changed:** `src/facts/facts.json` (refreshed with `pnpm facts:refresh`); `src/site/routes.ts`;
`vite.config.ts` (writes `llms.txt` and `llms-full.txt`); `tests/journeys/hosting.journey.ts`,
`nav.journey.ts`; `docs/superpowers/features.md`.

Registering `/proof/` and `/api/` makes their links appear everywhere `linkTo` is asked for them: Proof and API in
the bar and the menu, the footer's two links, and the home page's two "more" lines to the proof. Proof is now the
fifth link at every size, and `/proof/` marks it current.

**Journeys:**

| Test | File |
|---|---|
| the proof page shows each fact with where it is read from, and the toolkit's commit | `proof.journey.ts` |
| every "Works today" on the home page names a proof that the proof page says holds | `proof.journey.ts` |
| the API page lists every package, and typing or picking a package narrows it | `api.journey.ts` |
| on a 360 by 640 phone the first name is in the first screen, and the placeholder is easy to read | `api.journey.ts` |
| llms.txt and llms-full.txt are plain text and link only to pages that are there | `hosting.journey.ts` |

**Done when:**

1. The bar shows Proof at 360 by 640 (in the menu), 820 by 1180 and 1280 by 720, `/proof/` has
   `aria-current="page"` on it and on nothing else, and `/api/` marks API.
2. `pnpm facts:check` passes on the refreshed file, and the SR-1 offline run (its item 13) still passes.
3. Every "Works today" on the home page names a proof, and `/proof/` shows that proof with "Holds".
4. Every API entry is in `atCommit` and `published` for its entry point. Adding an entry `notARealName` fails
   `pnpm test:node` and `pnpm build` with "The API page names "notARealName", which @automataframework/core does not
   make public."
5. An API entry whose name is at the commit but not in the published version fails the build with a sentence that
   says so and names the package and version.
6. Every number on `/` and `/proof/` equals the value worked out from the facts, checked by a journey that reads
   both.
7. `/llms.txt` and `/llms-full.txt` answer 200 as `text/plain`, every address in them answers 200 in the build, and
   neither names a `soon` guide.
8. With scripts off `/api/` shows every name and no filter. With scripts on, typing "replay" leaves only names or
   lines that contain it, and the count says how many.
9. No rendered page contains "DUEL".
10. The SR-1 audit (item 2) passes on `/proof/` and `/api/`, and both match their boards within 8 px apart from the
    named differences (the chips row on a phone).

### SR-3: `/agents/`, the docs hub, Overview, search

**Files added:** `src/site/pages/agents.ts`; `src/site/docs/guides.ts`, `render.ts`, `overview.ts`;
`src/site/search.ts`; `src/site/client/search.ts`; `agents/index.html`, `docs/index.html`,
`docs/overview/index.html`; `tests/site/agents.test.ts`, `docs.test.ts`, `search.test.ts`;
`tests/journeys/agents.journey.ts`, `docs.journey.ts`, `search.journey.ts`.

**Files changed:** `src/site/routes.ts`, `chrome.ts` (the dialog and the search buttons), `llms.ts`;
`src/styles/{docs,search}.css`; `docs/superpowers/features.md`.

The site's own `docs/` folder holds project documents and now also `docs/index.html` and `docs/overview/`. Vite
builds only the named inputs, so the Markdown files are never published; a test holds that `dist/` has no `.md`.

**Journeys:**

| Test | File |
|---|---|
| the agents page lists the starter's skills and tools, and opens llms.txt | `agents.journey.ts` |
| the docs hub opens Overview, and a guide not written yet cannot be pressed or reached with Tab | `docs.journey.ts` |
| a guide's side list and "On this page" links work, folded on a phone | `docs.journey.ts` |
| ⌘K opens search, typing finds a page, a doc, an example and an API name, and Enter opens the pick | `search.journey.ts` |
| search finds no guide that is not written yet | `search.journey.ts` |
| search is usable by keyboard alone, and closing it gives focus back | `search.journey.ts` |
| on a phone the search dialog shows no key hints | `search.journey.ts` |

**Done when:**

1. B1: the hub has ten cards with the `Soon` tag. None is an `a`, a `button` or a Tab stop. Searching for each of
   their titles gives no Doc result. No rendered page has `href="#"` or an address that answers 404.
2. Searching "replay" gives Record and replay (Example) and `replayPlay` (API), and no Doc. After SR-4 it also gives
   Determinism & Replay, first among Docs.
3. ⌘K and Ctrl K open and close the dialog in all three engines. With the dialog open, Tab never leaves it. Esc
   closes it and `document.activeElement` is the button that opened it.
4. At a coarse pointer the row of key hints has no box. On a computer it shows the right key for the platform.
5. Every command shown on `/agents/` is in the facts, and every file path shown exists in the starter. With
   `/agents/` and `/docs/` registered, no link is left out anywhere: every board's links are all there.
6. On every page the tone rule holds: `getComputedStyle` gives the quiet colour for `.lede`, `.sub` and prose
   paragraphs, and the words colour for headings.
7. On a 360 by 640 phone a code panel wider than its box shows the right-edge fade at the start and none at the end.
8. The SR-1 audit (item 2) passes on all three new pages and on the open dialog and menu, and each matches its board
   within 8 px apart from the named differences (`Soon` cards, tones, hints).

### SR-4: the first five guides

**Files added:** `src/site/docs/{determinism-and-replay,agent-rules-and-skills,faq,mobile-and-accessibility-shell,
capabilities-and-mit-license}.ts`; `docs/<slug>/index.html` for each; a case per guide in `tests/site/docs.test.ts`.

**Files changed:** `src/site/docs/guides.ts` (five entries become `written`); `tests/journeys/docs.journey.ts` and
`search.journey.ts`; `docs/superpowers/features.md`.

The guides may land as up to five pull requests in the order below, since each is whole by itself. New words are
written for this site; nothing is copied from the earlier portal.

| Guide | It answers | Read from, at the facts' commit |
|---|---|---|
| Determinism & Replay | Why the same inputs give the same game; the tick, the seed, recording, replaying, comparing two runs, where it is checked | the core package's sources and README, the starter's `record` and `replay`, the feature map |
| Agent Rules & Skills | What `AGENTS.md` is for, the four skills, the eight tools and their MCP names, what `check --fix` puts back | the starter's `AGENTS.md`, skills folder, scripts and tools file |
| FAQ | Short answers: is it free, what works today, 2D and 3D, which browsers, can I ship a game, where the editors are, how to report a problem | the claims, the facts, the licence files |
| Mobile & Accessibility Shell | Touch, turning the screen, safe areas, changing any button, easier controls, colours, letters, six languages | the shell package's sources and its content kinds |
| Capabilities & MIT License | What works, what is being built, what the licence covers, and the art package's own licence | the claims, each package's `license` |

**Done when:**

1. Each guide is `written`, has its page, is a link on the hub and in the side list, is in search and in both
   `llms` files, and has a "Next" card to the guide after it.
2. Every name marked `api(…)` and every command marked `command(…)` is in the facts. A sentence that states a number
   takes it from the facts, not from the keyboard.
3. Each guide is checked by a reviewer against the sources in the table, and the review lists every sentence it
   could not trace.
4. A guide says "Being built" for anything the claims call `building`, and nothing a `building` claim covers is
   described as working.
5. The tone rule, the audit and the code panel fade hold on each guide at all four sizes.
6. After the fifth guide the hub shows five `Soon` cards: the "From …" guides.

**After SR-4:** the five "From …" guides (Unity, Godot, Unreal, GameMaker, Web), one pull request each. They are the
most work and the easiest to get wrong, so each needs a reviewer who knows that engine's words.

## Architecture tests

In `tests/architecture/`, run by `pnpm test:node`. Each renders the pages through `ROUTES`, so none needs a build.

| Test | It fails when |
|---|---|
| `routes.test.ts` | a route has no HTML shell, an HTML file outside `dist/`, `node_modules/` and `docs/superpowers/` has no route, two routes share a path, a shell lacks one of the four marks, or the Vite `input` list is not exactly the routes' files |
| `links.test.ts` | an `href` on any route's rendered page is `#`, or points at a path that is not a route, a file in `public/`, a file the build writes (`llms.txt`, `llms-full.txt`, `version.txt`), or an `id` on its target page. No path is let off |
| `head.test.ts` | a page lacks one of the head tags, has two of one, or names a picture that is not an absolute address on the site |
| `layers.test.ts` | a file breaks one of the four import rules in "One registry of pages" |
| `public-words.test.ts` | a rendered page, `llms` file or file in `public/` has a private name pattern, a retired stack name, "DUEL", or a `github.com` address outside `https://github.com/AutomataFramework/` |
| `no-waitlist.test.ts` | "waitlist" or `#join` is in a rendered page or a style file other than the kept ones |
| `no-script-needed.test.ts` | a control that needs script is not rendered `hidden`, or a page has an inline script or an inline `style` |
| `styles.test.ts` | a style file is over 400 lines, or `src/styles.css` holds anything but imports |
| `guides.test.ts` | a `written` guide has no shell, a `soon` guide has one, or a `soon` guide is in the search index or an `llms` file |

`knip` stays strict: no ignored files and no new ignored dependency. `lenis` is imported by `client/smooth.ts`, so
it needs no ignore. `biome` stays on the recommended preset with no rule turned off and no ignore comment added.

## Privacy and hygiene

- No private name, private project, credential or session link in any tracked file, commit, log or pull request.
  The deny-list of patterns lives in `tests/architecture/public-words.test.ts`; that file is the only tracked file
  that may spell a retired stack name, and it holds no private name (the owner's names are checked by
  `scripts/check-commit-authors.ts`, as today).
- The site describes the toolkit as it is now. No page, guide, `llms` file or code comment names the rendering or
  effects libraries of the earlier attempt.
- Every GitHub link is under `https://github.com/AutomataFramework/`.
- Author and committer on every commit: `McThayDT <107786093+mcthaydt@users.noreply.github.com>`.
- Every commit carries a truthful `Checked:` trailer that names the commands that ran and passed, and says plainly
  which did not run. No tool credit lines.
- Every pull request ends with `Requested by **McThayDT**`.
- The copied boards are checked for private names and local paths before they are committed. The mockup's build
  scripts are not copied: they hold paths on the owner's machine.

## Risks

- **`lenis` and the safety header.** If the pinned version writes an inline style, the header blocks it and the
  journeys' console watch fails. The fallback, inside D3, is a 30-line wheel smoother of our own with the same
  `lerp`; it needs no new approval because it removes a dependency.
- **B2 may not be the frame's to fix.** If a game draws a fixed picture and leaves bars in any box, the fix is in the
  example. The measured table in SR-1 settles which, before any frame rule is written.
- **The published packages may trail main.** An API name on main but not on npm fails the build by design. The fix
  is to leave it off the page until it is published, not to weaken the check.
- **`facts.json` can fall behind.** It is honest about its commit, and `/proof/` shows it. A scheduled refresh would
  need a workflow change, which is outside this approval; it is a follow-up for the owner.
- **Changing the safety header.** `script-src 'self'` lets the site run its own bundled code and nothing else. No
  page takes input that is written back as HTML: search results are filled with `textContent`.

## Out of scope

- A live deploy, and any change to the stored sign-ups.
- The five "From …" guides.
- Changing a package's description in the toolkit (the "DUEL" wording there is a follow-up in that repository).
- New examples, and any change inside an example or the shell beyond what B2 forces.
- Languages other than English for the site's own pages.
- Analytics, cookies or any request to another address.
