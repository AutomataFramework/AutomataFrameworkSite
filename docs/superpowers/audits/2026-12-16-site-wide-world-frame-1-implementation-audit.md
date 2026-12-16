b57770f PASS

- Current task: the one review of Site pull request #181 (step 10c, unit S10c-3: the examples frame that lets the
  game fill a phone, and the "Wide world" row), lane 2, at b57770f.
- Last commit: b57770f (the commit read; this file is the only thing this reviewer commits), 2026-12-16 15:44 UTC.
- Next step: the builder cherry-picks this commit (McThayDT as author and committer), marks the pull request ready
  and queues the merge. The full run (WebKit and Firefox) must end green before the merge: no job ran them here.
- Open decisions: none for the review. Two of the builder's calls go on the owner's list (see "The three questions").

# Site frame and Wide world row (S10c-3), implementation audit 1

Reviewer: fresh session (Fable 5.2, medium), 2026-12-16 15:36 to 15:44 UTC. Read from `main` (18d5c85):
`REVIEW.md` and the feature map; then the body of #181 and the whole diff `origin/main...b57770f` (8 files, 181
added, 15 removed). Spec: Framework `main`,
`docs/superpowers/specs/2026-12-16-step-10c-fill-the-whole-screen-design.md`, unit S10c-3, criterion 20. The Site
is not in Graphify, so callers were found by search. 0 Important, 6 Nits, 1 Pre-existing.

## What ran, at b57770f (Node 22.23.5 here, Chromium)

- `pnpm install --frozen-lockfile`, `pnpm test:node`, `pnpm lint` (73 files, clean), `pnpm typecheck` (clean),
  `pnpm build`.
- `playwright test --project=chromium examples.journey`: 15 passed, the five real-example cases among them.
- The cases fail by themselves: with `src/styles.css` put back to `main`'s and the site rebuilt, 6 of the 15 fail
  (small phone home page, both smallest-phone frame cases, and the real example on the three phone sizes; "the
  frame's height at 310 wide on a 640 px tall screen", off by 190, and so on). Tablet and computer pass on both, as
  they should: their frame did not change. The file was put back and the site rebuilt.
- My own probe (a journey file, never committed) loading the real Wide world in the frame at ten sizes, pressing
  through to play, measuring the frame, the game's box, the canvas and every control, with pictures at the cover, in
  play and 3 s later. And a second probe dragging a finger (real touch events) on the page's margin, the example's
  bar, the game and the strip, to see what scrolls the page. Evidence: `/mnt/project-files/step-10c-site-review/`.

## Criterion 20

| Part | Result | Evidence (measured here) |
| --- | --- | --- |
| Phone: the 16 by 9 game with bar and strip, or 80% of the screen, whichever is more; never past the screen | PASS | 360 by 640: frame 512 (80%); 390 by 844: 675; 320 by 568: 454; 700 by 900: 720; 640 by 360: 360 (the screen) |
| Tablet and computer as today, never past the screen | PASS | 820 by 1180: 442; 1440 by 900: 520; 1024 by 600: 520; 844 by 390 (a big phone sideways, wide layout): 390, the screen |
| Small phone upright: the game's box 360 px tall or more | PASS | 310 by 364 (was 174 tall) |
| Small phone sideways: the 212 px box | PASS, with a call | 590 by 212, not 640 wide: see question 1b below |
| Computer: the frame's height is what it was | PASS | 520, game 662 by 372, and the same journey passes on `main`'s CSS |
| The canvas's measured box | PASS | at all ten sizes the canvas is the game's box to the pixel (for example `[0,52,310,364]` both), from the bar to the strip, edge to edge |
| The `wide-world` row after step 10's, its page and share picture | PASS | `list.ts`; `block.test.ts` case; page file as the other rows'; `public/examples/wide-world.png` 1200 by 630 |
| Its frame loads | PASS | the real-example case's `showsPicked` waits for the frame at the examples Worker's address, then finds the game's box inside it |
| Preview builds only | PASS | no workflow or deploy file in the diff |
| Tests: frame and canvas on the three sizes and sideways | PASS | `frameFits` on the three sizes, 360 by 640 and 640 by 360; the canvas on all five |

No two controls meet in the frame at the device matrix's sizes or at 640 by 360 (Pause, stick, Jump, Lines, the
sign's Close, the bar's three and the strip's two, boxes in the `.json` files). The page is never wider than the
screen (scrollWidth equals the width at all ten sizes).

## The three questions

1. **"Under 722 px of column" read as "on a phone": right.** The spec's words cannot all hold: the tablet's column
   is 524 px and the computer's 662, both under 722, and the same criterion says the computer's frame keeps its
   height; the spec's own design call says "the Site's frame on a phone is 80% of the screen's height". The 722 is
   where the strip changes height, not where a phone ends. Read literally, the computer's frame would be 720 tall
   and the tablet's 944. The page's 700 px phone layout is the plain line to draw, and the journey writes the rule
   a second time and checks it against the browser. For the owner's list, not a finding.

   1b. **Sideways the game is 590 wide, not the spec's 640: right, and the margins are needed.** Measured: a finger
   dragged on the example's bar, its game or its strip does not move the page at all (0 px, upright and sideways);
   only the page's 25 px margins scroll it (105 px for a 120 px drag). Sideways the frame is the whole screen, so
   edge to edge would leave a visitor no way to scroll on. The spec's 640 comes from the mockup's board of the
   example on its own page. For the owner's list; see P1.
2. **The held queue row trimmed, not closed: right.** The spec says "closed by this", but the row has since taken on
   the pane and width work from steps 7, 9 and 10, with the owner's card "Fix it with step 10" and a sketch owed.
   Closing it would drop that work. See N4.
3. **The real Wide world from the examples Worker, on Chromium: accepted.** The spec asks for the canvas's measured
   box, and only the real game has one. It ran in CI's `quick journeys` at this head in about 2 s a case. See N5.

## Reaches

`.examples iframe` is drawn by `src/examples/block.ts` and measured by `examples.journey.ts`. `GROUPS` /
`EXAMPLES` are read by `block.ts`, `vite.config.ts`, `block.test.ts`, and the journeys `examples`, `hosting`,
`home` and `page.ts` (search: the same seven files the body lists). None left out. Feature map: both new rows name
tests that exist under those titles.

## Findings

- **N1, the body's WebKit line.** UNIT: the pull request body. TAG: Nit. REASON: "the frame cases run on all three
  engines in CI" is true of the full run only; at this draft head `quick journeys` ran Chromium alone
  (`--project chromium --max-failures=1`). EXPECTED: say the full run is the check. FIX: the body.
- **N2, no older-browser line for `svh`.** UNIT: `src/styles.css`. TAG: Nit. REASON: a browser without `svh`
  drops the whole `height` and the frame falls to 150 px. EXPECTED: the old `calc(...)` height on the line before,
  as a fallback. FIX: one line in each of the two rules.
- **N3, the row's line.** UNIT: `src/examples/list.ts`. TAG: Nit. REASON: "The game fills your whole screen" is
  read beside a framed game that does not. EXPECTED: for example "The game fills whatever screen it gets."
- **N4, the trimmed queue row still quotes the old boxes** ("game box 310 by 174", "frame 310 by 322"). The taller
  frame may already have fixed "Go on" below the box and the stacked Keep answers. EXPECTED: measure again when the
  row is built. FIX: `docs/superpowers/queue.md`, that row.
- **N5, the real-example case leans on the live Worker.** UNIT: `examples.journey.ts`, `page.ts`. TAG: Nit.
  REASON: with no retries, the Worker down or the example's `data-automata="box"` renamed turns the Site red for a
  reason outside it; and `page.ts` still says the journeys never load the examples. EXPECTED: the comment in
  `page.ts` names the one case that does, and the case's first failure message says "the examples Worker did not
  answer". FIX: those two files.
- **N6, another per-step case** in `block.test.ts`; the queue's row "One expected-order case for the examples
  block" is still waiting. Fold when the file is next touched.
- **P1, a finger on the example cannot scroll the page.** UNIT: the Examples harness (the frame's inside) and the
  Site's frame. TAG: Pre-existing (before this change the sideways frame was 480 px on a 360 px screen, so worse).
  EVIDENCE: `scroll-640x360.json`, `scroll-360x640.json`: bar, game and strip 0 px; margin 105 px. EXPECTED: a
  drag on the example's bar or strip scrolls the page, or the page shows a clear way past the frame sideways.
  FIX: a queue row; the design round (SE-2) should look at the sideways phone.

## Edge cases

- Leaving mid-request: PASS. The change sends and stores nothing; the real-example cases and my probe leave the
  page with the game running and its files in flight, and no error is logged.
- Slow or failed network: PASS. The frame cases answer the example with a still stand-in page (nothing of the game
  loads) and the frame's height is the same as with the real game: it does not wait on the example.
- The smallest phone: PASS. 360 by 640 and 640 by 360 are journey cases now; also probed at 320 by 568.
- WebKit (and Firefox): not run at this head. A draft's run is Chromium only and this container has no WebKit. The
  job that runs them is `journeys` in the full run, when the pull request is ready and in the merge queue; it must
  end green before the merge. Unlike the earlier rows, this diff adds CSS a browser runs (`svh`, `min()` and
  `max()` over `cqi`), so that run is the real check, not a formality. The real-example case skips on both.

## CI at b57770f

`plan` success; `quick check` success; `quick build` success; `quick journeys` success (52 tests: 51 passed, 1
skipped, the live check; Chromium only); `quick gate` success; `rules` success; `commit-authors` success (twice);
`preview` success; the docs-only job skipped, as it should for a code change. Nothing red.

## Standing rules

Both commits are McThayDT's as author and committer, each with a `Checked:` line. The body ends "Requested by
**McThayDT**" and carries the preview link. No private game name. Words are plain. The frame's new shape is the
owner's approved mockup (2026-12-16 03:16 UTC); the new share picture goes on the slice's screens page.
