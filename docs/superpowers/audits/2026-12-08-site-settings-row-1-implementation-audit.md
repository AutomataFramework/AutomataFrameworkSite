Current task: review of Site pull request #165 ("Settings for everyone" joins the examples list, S4-4), 21acc74 only.
Last commit: 21acc74 examined; this file is the only thing this review commits.
Next step: the builder marks it ready (or adds `full-tests`); the reviewer reads the full run on the final head, then gives the PASS in words.
Open decisions: none.

# Site #165, "Settings for everyone" joins the examples list: implementation audit, cycle 1

**21acc74: no Important finding in the diff. The PASS waits for one thing: WebKit has not run at this commit.**

Reviewed 2026-12-08, 13:17 to 13:21 UTC, by a fresh reviewer (Fable 5.2, medium). Lane 2 (`src/`). The Site is not in
Graphify, so reaches were checked by search. `REVIEW.md` and `docs/superpowers/features.md` were read from `main`
(597fd4d). The brief is criterion 26 of the step 4 spec (Framework
`docs/superpowers/specs/2026-12-03-step-4-accessibility-and-settings-design.md`) plus the pull request's criteria.

## The diff

Three files, 37 lines added, none removed: a "Menus and screens" group with one entry in `src/examples/list.ts`, the
page `examples/settings-for-everyone/index.html` (byte-identical to `examples/move-with-anything/index.html`, by
`diff`), and the share picture `public/examples/settings-for-everyone.png` (1200 by 630 PNG: the yellow square on the
ground, the example in play). No test, golden or `verify` step changed: the two tests loop over the list, so the new
row is covered by adding it.

## Acceptance criteria

1. **A "Menus and screens" group holds the row (spec 26): met.** `list.ts` lines 54 to 64; the file's own comment
   puts steps 4 to 10 in that group. Live on the preview (its `/version.txt` reads 21acc74) the group's name shows
   above the row on tablet and computer, and above the example on the phone, as the other group's does.
2. **Shown as step 3's row is: met.** Same page file, same block, same picture size as `move-with-anything`.
3. **In preview builds only until the core batch goes live (spec 26; owner, core examples go live together after
   step 10): met.** No workflow deploys the live site: `ci.yml`, `commit-authors.yml` and `preview.yml` are the only
   three, and `preview.yml` uploads to the `automata-site-preview` Worker only. `this-repo` says the live site is
   frozen.
4. **A test that the row is there and its frame loads: met.** `tests/examples/block.test.ts` ("every example in the
   list has its page and share picture, and every page is in the list") and `tests/journeys/examples.journey.ts`
   ("picking an example opens its own page, with it picked" opens `EXAMPLES.at(-1)`, now this row, and polls until
   the frame's address has loaded). Run here at 21acc74: `pnpm test:node` 11 files, 119 tests pass; the examples
   journeys on Chromium, 8 pass at small phone, tablet and computer.
5. **Lint, typecheck, build: met.** `pnpm lint`, `pnpm typecheck` clean; `pnpm build` wrote
   `dist/examples/settings-for-everyone/index.html`.

## Reaches

`GROUPS`, `EXAMPLES`, `playAddress` and `filesAddress` are read by `src/examples/block.ts`, `vite.config.ts`,
`tests/examples/block.test.ts` and `tests/journeys/examples.journey.ts`; a search finds no other reader, so the
body's list is whole. No exported symbol changed shape. Feature map: the four "The examples" journeys keep their
tests; no new journey, so no new row.

## The live walk (preview at 21acc74; small phone 390×844, tablet 820×1180, computer 1440×900)

At each size: home, pick "Settings for everyone" (tap on phone and tablet, click on computer), look at 0.5 s and
3.5 s, start the framed example, look again at 0.5 s and 3.5 s. Measured from the page, not by eye.

- **The row.** Tablet and computer: four names in one column, 44 px tall each, "Menus and screens" 22 px above its
  row; the picked row carries the mark. Phone: one row of names, each 44 px tall, the picked name first (x 24 to 232,
  inside the row) and "The page aro" showing after it; no sideways page scroll (page width 390, 820, 1440).
- **No two controls overlap** at any size (every name, both buttons and the waitlist link, boxes compared pairwise).
- **The page.** One `h1` "Settings for everyone"; title "Settings for everyone: an Automata example"; share tags name
  its own line, address and picture; the address line reads `automataframework.com/examples/settings-for-everyone/`.
  "Play full screen" goes to the example on the examples Worker; "See its files" to
  `examples/core/settings-for-everyone`, which is on Examples `main` (README.md, main.ts, messages, public,
  vite.config.ts). Buttons 52 px tall.
- **The frame.** It loads the example with no console error, failed request or 4xx at any size. It waits under
  "Tap to try" (phone, tablet) or "Click to try" (computer), never autoplays; one tap or click starts it and the
  opening screen shows "Tap or press any key to skip". Nothing stood still between the two looks that should move.
- **Keyboard only (computer).** Tab goes through the four names, the frame, Play full screen, See its files; every
  link shows a solid 3 px ring.
- **Words.** "Walk, jump and run, then make it yours: change any key, pick easier controls, colours for eyes that
  mix them up, and letters that are easier to read." Plain, no jargon, no added caption or tooltip. One main action.

## Edge cases

- **Leaving mid-request: PASS.** Small phone, network slowed to 400 kbit/s with 400 ms delay: the waitlist link was
  tapped while the frame was still loading; the home page's "Be first in line." showed, and going back loaded the
  page and frame again with no error.
- **Slow or failed network: PASS.** Slowed as above, the heading and line showed at 0.5 s, before the frame; the frame
  finished by 13.5 s with no error. With the examples address blocked outright, the heading, line and both buttons
  still show.
- **The smallest phone: PASS.** The 390×844 walk above, and the journeys' small phone run.
- **WebKit: NOT RUN at 21acc74.** This container has Chromium only. On a draft, CI's `quick journeys` runs Chromium
  only (`ci.yml`, `ENGINES`), so no job at this commit ran WebKit or Firefox. The job that does is `journeys` in the
  full run, which starts when the pull request is marked ready or carries the `full-tests` label. `REVIEW.md` asks
  for the job that ran it by name, so the PASS is held until that job is green on the head being merged.

## CI at 21acc74 (read 13:21 UTC, every job ended)

`plan` success, `rules` success, `commit-authors` success (twice: its own workflow and inside `ci`), `quick check`
success, `quick build` success, `quick journeys` success, `quick gate` success, `preview` success, `docs` skipped
(not a docs-only change, as `plan` decides). None failed, so no log needed reading. This is the draft's quick run.

## Findings

No Important finding in the diff.

- **Held, not a defect:** WebKit and Firefox, as above. Nothing to fix in the code; the full run has to happen.
- **Nit:** the share picture is the bare play area, with no chip or pause button, where `move-with-anything.png`
  shows its screen as a player sees it. Fine as it is; worth matching when the pictures are next taken.
- **Pre-existing (queued, Site queue row "Small phone: the examples frame"):** on the phone the frame is 340 px wide
  and the example's opening screen is cut by its edge after "Tap to try". Same as the other rows; not this diff.
- **Note, for the walk's record:** the headless browser shows "This device has no graphics card the game can use".
  That is this container; it belongs to the Examples repo and is not judged here.
- **Note:** the new page and share picture are new pictures, so they go on the screens page at the slice end.

## Housekeeping

The one commit is authored by McThayDT and carries its `Checked:` line, with no co-author or session line. The body
opens with the attribution lines, has the preview link line, `## Reaches`, and ends "Requested by **McThayDT**".
No live-state file is on the branch.
