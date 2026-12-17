# Automata Framework: the website

This repository contains the pages for [Automata Framework](https://automataframework.com), including the
examples, privacy page and waitlist. The live site is frozen. See the [working guide](AGENTS.md) before making changes.

- Vite builds the pages into `dist/`. Same-repository pull requests and pushes to `main` update static previews
  behind Cloudflare Access. Previews omit the waitlist functions, database and mailer. Merging does not publish
  to the live site.
- **The site has its own look**: palette No. 325 (deep green ground, yellow words, ocher for what can be pressed) and
  the fonts Fraunces and Onest. The colours and fonts are in `src/styles.css`. The fonts' licences are served at
  `/licences.txt`.
- GitHub Actions runs checks and builds the site. Run `pnpm lint`, `pnpm typecheck`, `pnpm knip` and
  `pnpm test:node` locally before pushing. The browser journeys (`pnpm test:journeys`) exercise the built site in
  Chromium, WebKit and Firefox.

## Try it on your machine

You need [Node](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io). Then, from this folder:

```
pnpm install
pnpm build
pnpm exec wrangler pages dev dist
```

- `pnpm install` fetches what the site needs.
- `pnpm build` makes the whole site in the `dist/` folder.
- `pnpm exec wrangler pages dev dist` serves that folder the way Cloudflare Pages does. Open <http://localhost:8788>.

Something went wrong? Read the last line the command printed: it says what is missing. The most common cause is an older
Node, so check `node --version` says 24 or higher.
