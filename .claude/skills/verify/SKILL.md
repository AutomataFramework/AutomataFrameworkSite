---
name: verify
description: Use when a change alters what the product does, before calling it done and before each commit that changes behavior: starts this repo's app or game from a clean checkout and drives it the way a person would.
---

# Verify

The public site (automataframework.com): one page that says Automata Framework is coming soon, shows the examples
running in a frame, and takes names for the waitlist, which sends a confirm email.

## Start it

From a clean checkout in a cloud container, in order. First pick the Node version (or other runtime) that `engines` in `package.json` asks for. Then install, build, and start every stand-in for an outside service (a database, payments, mail, sign-in), never the real one.

```bash
# Node 24 as `engines` asks (CI); Node 22 also builds and serves it. The same start as playwright.config.ts 37-50.
pnpm install --frozen-lockfile
pnpm build                                   # the site into dist/
export WRANGLER_SEND_METRICS=false WRANGLER_REGISTRY_PATH="$PWD/.wrangler/journeys-registry"
rm -rf .wrangler/journeys .wrangler/journeys-registry mailer/.wrangler/tmp/email && mkdir -p .wrangler
pnpm exec wrangler d1 migrations apply automata-waitlist --local --persist-to .wrangler/journeys   # a fresh local waitlist
(cd mailer && pnpm exec wrangler dev --ip 127.0.0.1 --port 8791 --inspector-port 9231 --persist-to ../.wrangler/journeys > ../.wrangler/mailer.log 2>&1) &   # the mailer stand-in: sends nothing
pnpm exec wrangler pages dev dist --ip 127.0.0.1 --port 8788 --persist-to .wrangler/journeys --binding WAITLIST_SECRET=verify --binding WAITLIST_SENDER_POSTS=100000 --binding WAITLIST_DAILY_POSTS=100000 > .wrangler/site.log 2>&1 &
```

It is ready when http://127.0.0.1:8788/ and http://127.0.0.1:8791/cdn-cgi/local/explorer/api/local/workers both answer; never the live site, real database or real mail. Last clean start, timed with `date` before and after: 24 seconds from a clean clone to both answering (16:48:19 to 16:48:43 UTC, 2026-12-08, install and build included), on commit d5dbbd9.

## Drive it

Open it in a real browser: the Chromium and Playwright the container already has (`require('playwright')`, then `chromium.launch()`), at the sizes the change affects (see "Shoot what the change touches" in `visual-check`). Tap, click, type and press keys the way a person would, and find things by their label or role. Take a screenshot at deviceScaleFactor 1 for your own check, and save it in the scratchpad, never in the repo. The main screen, what it shows and how to use it:

Open http://127.0.0.1:8788/ at 1280 by 720. The home page: "automata" at the top, the big "Coming soon." and a line
saying what Automata Framework is. Below it the examples: a list on the left ("The page around the game" picked, then
"Open a window", "Move with anything", "Settings for everyone", ...) and the picked example in a frame on the right.
Below that, the waitlist: "Be first in line.", an email field, the first-editor pick and "Add me to the list".

## The journeys

One line each, from a person's side: where it starts, the steps, and what they see at the end.

- Home: the page says what Automata Framework is and that it is coming soon; Tab reaches every link and field with
  a ring you can see; "Font licences" opens the licence notices.
- Examples: pick one in the list: its own page opens with it picked; "Put your name on the waitlist" goes back to
  the form.
- Waitlist: type an email, pick an editor, "Add me to the list": a thank-you that says to check the inbox. The
  confirm email is a file under `mailer/.wrangler/tmp/email/`; its link confirms, and its leave link takes the
  address off the list.
- A missing page (http://127.0.0.1:8788/nothing) answers 404, says so and offers the way home.
- Every journey is in `docs/superpowers/features.md` and runs as `pnpm test:journeys` (Playwright, which starts the
  same servers itself).

## Stop it

Stop every server it started and clear what it wrote, so the next run starts clean.

Stop the two background `wrangler` jobs (`kill %1 %2` in the shell that started them, or stop their background
tasks), then `rm -rf .wrangler/journeys .wrangler/journeys-registry mailer/.wrangler/tmp/email`.

## When it breaks

A step that breaks or flakes is fixed in this skill first. Each known way a start or a step fails, what it looks like, and the fix:

- The example frame stays black in a container: it loads the examples from their own host
  (`automata-examples-preview...workers.dev`), which the network may refuse, and the games need a graphics card the
  container lacks. The page around it is still checked; the frame is checked on the examples' own preview.
- Every waitlist email fails: a mailer from an earlier run is still in the registry. Stop both servers, clear
  `.wrangler/journeys-registry` and start again.
- `EADDRINUSE` on 8788, 8791 or 9231: a server is still running; stop it.
