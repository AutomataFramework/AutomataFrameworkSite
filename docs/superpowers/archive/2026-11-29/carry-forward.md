# Carry forward (AutomataFrameworkSite)

What the new setup needs from the old one, written when the old workflow was cleared on 2026-11-29 (Stage 0 of
the roadmap). Everything else from the old workflow is in this folder, or in git: the old rules, skills, hooks and
workflows are at `7e4f0c5` (`git show 7e4f0c5:.github/workflows/site.yml`, and so on).

## Standing permissions

- Merging (the owner, decision card 2026-11-27 04:32 UTC, for all four repos): sessions may merge any pull request,
  lane 3 included, once its required reviews pass and CI is green, and report after. Not covered: product choices,
  money, new accounts, releases and tags, credentials, production data.
- 2026-11-16, the owner: a deletion the plan called for that git can restore merges on green, with a
  before-and-after note.

## Budgets

- None written down. CI ran on GitHub's runners (free, public repo); hosting is Cloudflare Pages, a D1 database and
  a mailer Worker on the owner's Cloudflare account.

## Keys and settings (names only, no values)

- Actions secret: `CLOUDFLARE_API_TOKEN`. Actions variable: `CLOUDFLARE_ACCOUNT_ID`.
- Waitlist bindings (set on Cloudflare, not in the repo): `WAITLIST_SECRET`, `WAITLIST_SENDER_POSTS`,
  `WAITLIST_DAILY_POSTS`; the D1 database `automata-waitlist`; the mailer Worker from `mailer/wrangler.toml`.

## Deploys stopped

- The old `site` workflow deployed every merge to `main`: D1 migrations (`wrangler d1 migrations apply
  automata-waitlist --remote`), then the mailer (`wrangler deploy -c mailer/wrangler.toml`), then the site to
  Cloudflare Pages, then checked the live address served that build. With it gone, the live site stays as it is and
  nothing deploys on a merge until the new CI does.
- The daily `delete-closed-pr-branch` cleanup is gone too.

## Known flaky tests

All seen once, passed on re-run, not proven fixed:

- `play.journey.ts` and `motion.journey.ts` (Firefox font download aborted; WebKit page load timed out after the
  local workerd dropped a connection), 2026-11-20 and 2026-11-21.
- `look.journey.ts`, tablet-1180x820, live job: `net::ERR_CONNECTION_RESET` loading the live site, 2026-11-24.
- `pnpm build` (`scripts/take-pictures.ts`): Chromium refused a screenshot, 1 in 195 builds, 2026-11-26. #128 now
  waits for two drawn frames and names the picture if it fails again.
