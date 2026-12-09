# Site row for the Saves example (S5-3), implementation audit 1

- Current task: the one review of Site pull request #169 (the "Save and come back" row), lane 2.
- Last commit: judged 55a034c (the pull request's head); this file is the only thing this branch adds.
- Next step: the builder cherry-picks this file; the reviewer says PASS in words on the new head; the full run
  (WebKit and Firefox) must end green before the merge.
- Open decisions: none.

**55a034c PASS**

Reviewer: Fable 5.2, medium, a fresh look at this repo, 2026-12-09 00:39 to 00:43 UTC. Read from `main`: `REVIEW.md`,
`CLAUDE.md`, `docs/superpowers/features.md`. Spec: Framework `main`,
`docs/superpowers/specs/2026-12-08-step-5-saves-design.md`, criterion 15. No Important finding.

## What ran, at 55a034c (Node 22.23.5, Chromium 1243)

- `pnpm install --frozen-lockfile`; `pnpm lint` (67 files, clean); `pnpm typecheck` clean; `pnpm test:node` 11 files,
  119 pass; `pnpm build` writes `dist/examples/save-and-come-back/index.html` and `.png`.
- By hand with Playwright on the pull request's preview (`https://pr-169-automata-site-preview.ruken-beta.workers.dev`)
  at 375 by 667 (touch), 820 by 1180 (touch) and 1440 by 900, at 2x: 16 pictures in
  `/mnt/project-files/audits-step-5-saves-site-row-review/`. The example's page seen 0.5 s and 3.5 s after its frame
  showed (it holds under "Click to try", as it should), then play inside the frame seen 0.5 s and 3.5 s apart (the
  square walked down).

## Criterion 15

| Part | Result | Evidence |
| --- | --- | --- |
| A row under "Menus and screens", after step 4's | PASS | home page links in order: page-around-the-game, open-a-window, move-with-anything, settings-for-everyone, save-and-come-back, at all three sizes; the page's label reads "MENUS AND SCREENS" |
| Shown as that row is | PASS | same row height (44 px), same page file (`cmp` with `settings-for-everyone/index.html`: identical), share picture 1200 by 630 like the other four |
| Its frame loads | PASS | frame `src` is `https://automata-examples-preview.ruken-beta.workers.dev/save-and-come-back/` (status 200); "Click to try" / "Tap to try" shows inside it; a new game plays in it; no response of 400 or more, no page error |
| A test that the row is there and its frame loads | PASS | `tests/examples/block.test.ts` in the 119; `tests/journeys/examples.journey.ts` opens `EXAMPLES.at(-1)`, now this row: CI job "quick journeys" success |
| Preview builds only | PASS | `https://automataframework.com/examples/settings-for-everyone/` answers 404 and the live home page names no example: the live site is still the frozen one. No workflow deploys it (`ci.yml`, `commit-authors.yml`, `preview.yml` only; `preview.yml` deploys the preview Worker) |

The row's words are true to the example: each star saves, and closing the page in play saves too (measured in the
Examples review at 386ce44). The share picture shows the example in play (top bar, "Stars 0", the square, the star,
the pause button, the controls strip).

## CI at 55a034c

| Job | Result |
| --- | --- |
| ci (run 48197522616): plan, quick check, quick build, quick journeys, quick gate, rules | success |
| ci: the docs-only matrix placeholder | skipped (not a docs-only change) |
| commit-authors (run 48197522788) | success |
| preview (run 48197522618) | success |
| The full run (WebKit, Firefox) | not started: it runs when the pull request is marked ready and in the merge queue |

## Findings

None Important.

**N1 (Nit).** The body says the block test was not seen red first. It would be: the test loops over the list, so the
row without its page or picture fails it. No change asked.

**N2 (note for the screens page, SE-3).** The new share picture is a new picture; it goes on the slice's screens
page for the owner with the rest.

**P1 (Pre-existing).** On the small phone the example plays in a frame 325 px wide, where the HUD chip and the pause
button take much of the game's top edge. It is the held row "Small phone: the examples frame", the same for every
example.

## Reaches

Site is not in Graphify (owner, 2026-12-01), so by search: `GROUPS` and `EXAMPLES` are read by
`src/examples/block.ts`, `vite.config.ts`, `tests/examples/block.test.ts` and `tests/journeys/examples.journey.ts`,
as the body lists. No exported shape changed. The tests listed ran.

## Edge cases

- Leaving mid-request: ran. Opened the example's page and left for the home page before the frame loaded, 10 times
  at 375 by 667: 10 of 10 the home page came back whole, 0 page errors. PASS.
- Slow or failed network: ran. With the examples host cut off, the page still shows its name, its line, "Play full
  screen", "See its files" and the waitlist link, 0 page errors, no sideways scroll. With every answer from that host
  held 4 s, the page's own words show in 0.5 s and the frame fills in after. PASS.
- The smallest phone: ran. 375 by 667 by touch: the row is 178 by 44 px, no two controls overlap on the home page
  or the example's page, no sideways scroll. PASS.
- WebKit: cannot run here (Chromium only) and has not run in CI at this commit: the quick run is Chromium. The full
  run's browser jobs run it when the pull request is marked ready and again in the merge queue, and the merge
  waits on them. Until then: assumed to pass, not tested. The builder reads that run before the merge; a red
  WebKit or Firefox job there sends this back.
- Keys alone (1440 by 900): the row is the sixth Tab stop, with a 3 px solid ring (rgb 251, 230, 160); Enter opens
  its page. PASS.

## Changed tests

None changed or deleted. Commit 55a034c is authored and committed by McThayDT and carries its `Checked:` line; the
body ends "Requested by **McThayDT**".
