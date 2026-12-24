# Automata Framework: the website

This repository contains the pages for [Automata Framework](https://automataframework.com), including the
demos, the guides and the privacy page. The live site is frozen. See the [working guide](AGENTS.md) before making changes.

- Vite builds the pages into `dist/`. Same-repository pull requests and pushes to `main` update static previews
  behind Cloudflare Access. Previews omit the waitlist functions, database and mailer. Merging does not publish
  to the live site.
- **The site has its own look**: white and porcelain blue from Sanzo Wada's color combinations, with the fonts Zen Kaku
  Gothic New and Spline Sans Mono served from this site. The colours are in `src/styles/base.css`. The fonts' licences
  are served at `/licences.txt`.
- **Showcase and the studio logos wait for real games.** Both are off in `src/site/features.ts`. To look at them, add
  `?features=showcase,studio-logos` to an address.
- Run the [local checks](AGENTS.md#local-verification) before pushing. Every PR runs lint, type checks,
  Knip, unit tests and a build in `gate`. The separate `commit-authors` check also runs on PR edits.
  After each merge, main runs `pnpm test:journeys` once in Chromium, WebKit and Firefox with a local database seeded with test addresses.

## Try it on your machine

You need [Node](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io). Then, from this folder:

```
pnpm install --frozen-lockfile
pnpm build
pnpm exec wrangler pages dev dist
```

- `pnpm install` fetches what the site needs.
- `pnpm build` makes the whole site in the `dist/` folder.
- `pnpm exec wrangler pages dev dist` serves that folder the way Cloudflare Pages does. Open <http://localhost:8788>.

Something went wrong? Read the last line the command printed: it says what is missing. The most common cause is an older
Node, so check `node --version` says 24 or higher.

## Refresh the site

Run `pnpm facts:refresh` to read Framework and Examples main and published npm preview declarations.
The reader uses temporary Git repositories. To use existing committed sources, pass
`--framework <folder> --examples <folder> --ref HEAD`. npm access is still needed.
An unpublished package has no registry record or published exports.

Run `pnpm facts:check` locally before opening a PR or deploying. It rereads the pinned versions.
If the words or examples on the share picture change, run `pnpm share:picture`.
Commit the generated files together. Builds and Node tests use the snapshot offline.
The journey setup applies local migrations and resets only the twelve fixture addresses before each run.
