0b2a0b7 PASS

- Current task: the one review of Site pull request #179 (the "One more episode" row, its page and share picture,
  and the rows' unit line), lane 2, at 0b2a0b7.
- Last commit: 0b2a0b7 (the commit read; this file is the only thing this reviewer commits), 2026-12-16 07:54 UTC.
- Next step: the builder cherry-picks this commit (McThayDT as author and committer), marks the pull request ready
  and queues the merge. The full run (WebKit and Firefox) must end green before the merge.
- Open decisions: none.

# Site row for the One more episode example (S10-3), implementation audit 1

Reviewer: fresh session, 2026-12-16 07:52 to 07:54 UTC. Read from `main` (5421cf5): `REVIEW.md`; then the body of
#179 and the whole diff `origin/main...0b2a0b7` (4 files, 33 added, 0 removed, one commit; the branch is main plus
this commit). Spec: Framework `docs/superpowers/specs/2026-12-16-step-10-episodes-and-editions-design.md`, unit
S10-3, criterion 10 (the brief named 11; 11 is the slice end, 10 is this row, as the body says). The Site is not in
Graphify, so callers were found by search. 0 Important, 1 Nit, 2 Pre-existing.

## What ran, at 0b2a0b7 (Node 22.23.5 here, Chromium)

- `pnpm install --frozen-lockfile`; `pnpm test:node` 11 files, 128 pass; `pnpm lint` 72 files, clean;
  `pnpm typecheck` clean; `pnpm build` writes `dist/examples/one-more-episode/index.html`.
- One change made by hand and put back, red as it should be: the row's slug spelt `one-more-episod` in
  `src/examples/list.ts`. `vitest run tests/examples/block.test.ts`: 2 failed of 10 ("step 10's example,
  one-more-episode, is under Menus and screens right after change-it-live": `one-more-episode has a row: expected -1
  to be greater than -1`; and "every example in the list has its page and share picture, and every page is in the
  list": `one-more-episod: expected false to be true`).
- `cmp examples/one-more-episode/index.html examples/change-it-live/index.html`: identical.
  `public/examples/one-more-episode.png` is 1200 by 630 PNG, as step 9's is.
- By hand with Playwright on the pull request's preview (`https://pr-179-automata-site-preview.ruken-beta.workers.dev`,
  whose `/version.txt` reads 0b2a0b72d65fa2b85bcc5d876fa917ba955bfdf1) at 360 by 640 and 390 by 844 by touch, 820 by
  1180 by touch, and 1440 by 900. Pictures, seen 0.5 s and 3.5 s in, and `log.json` are in
  `/mnt/project-files/audits-step-10-site-review/`.

## Criterion 10

| Part | Result | Evidence |
| --- | --- | --- |
| A row after step 9's | PASS | `src/examples/list.ts`: `one-more-episode` follows `change-it-live` under "Menus and screens"; on the preview the list has 10 links, this one last, at all four sizes |
| Shown as that row is | PASS | one more entry of the same table, drawn by the same code; 44 px tall (160 px wide on the phones, 207 px on tablet and computer); page file identical to step 9's; share picture the same size |
| Preview builds only | PASS | no workflow file in the diff; the frame's address is the examples preview Worker |
| A test that the row is there | PASS | the new table line, red without the row (above), green with it |
| and its frame loads | PASS | `examples.journey.ts` "picking an example opens its own page" takes `EXAMPLES.at(-1)`, now this row; green in `quick journeys`. By hand, against the real Worker: the frame's address is `https://automata-examples-preview.ruken-beta.workers.dev/one-more-episode/`, it answers 200, and the cover ("Click to try" on the computer, "Tap to try" by touch) and the pane's "Your edition", "Standard", "Deluxe", "Break my newest save" are in the frame at all four sizes; title "One more episode: an Automata example"; 0 page errors, 0 failed requests |

"See its files" points at `examples/core/one-more-episode` on Examples `main`, which answers 200.

## Reaches

Every reader of `GROUPS` and `EXAMPLES` found by search (`grep` for both names and `examples/list` over `*.ts`) is
in the body: `src/examples/block.ts`, `vite.config.ts`, `tests/examples/block.test.ts`,
`tests/journeys/examples.journey.ts`, `tests/journeys/hosting.journey.ts`, `tests/journeys/home.journey.ts`,
`tests/journeys/page.ts`. No exported shape changed. The tests listed ran (CI below). No new journey, so no
feature-map row; the examples journeys, the home keyboard walk and the safety headers journey keep their tests.

## The changed test

`tests/examples/block.test.ts`: one line added to the steps' table. Nothing removed or weakened.

## Standing rules

- Plain words: "Play Morning, then Night, and your stars come with you. Switch editions to see what each one gets,
  or break a save and take the one before it." PASS (see N1 for the small phone).
- No two controls overlap: every visible link and button on the home page and the example's page measured at 360,
  390, 820 and 1440 wide, 0 overlaps; no sideways scroll on either page at any of them. PASS.
- Keyboard: on the computer, Shift+Tab then Tab lands on "One more episode" with `:focus-visible` and a solid 3 px
  outline, and Enter opens its page. The journeys' keyboard walk is green in Chromium at this head. PASS.
- No new UI: the row uses the list's look, so no mockup was owed. PASS.
- The picture is new, not changed: the example in play (top bar, "Stars 0", "Morning", pause, sky, ground, the yellow
  square, a pink star, the controls strip, the pane with "Your edition", Standard and Deluxe with Deluxe picked, "Deluxe
  also opens the second episode, Night.", "Break my newest save"), no private name. It goes on step 10's screens page.
- Identity: the one commit is authored and committed by McThayDT with a `Checked:` line and no other trailer; the
  body starts with the two attribution lines, holds the preview link line and ends with "Requested by **McThayDT**".
  No live-state file on the branch. PASS.
- KISS, DRY, YAGNI: one table entry; the page and build entry come from the table; nothing built ahead. PASS.

## Edge cases

- Leaving mid-request: ran, at all four sizes. With the examples host held 3 s, opened the example's page and left
  by the wordmark before the frame loaded: landed on the home page with the row there, 0 page errors. PASS.
- Slow or failed network: ran, at all four sizes. With the examples host cut off, the page still shows its heading
  "One more episode" and all 10 rows, 0 page errors. PASS.
- The smallest phone: ran. 360 by 640 by touch: 10 rows, the new one 160 by 44 px, 0 overlaps, no sideways scroll on
  either page; its page opens with the right title and the frame's cover. PASS for the row (inside the frame, see P2).
- WebKit: not run at this head. A draft's run is Chromium only and this container has no WebKit. The job that runs it
  is `journeys` in the full run, when the pull request is ready and in the merge queue; it must end green before the
  merge. The diff adds one table entry and no new code a browser runs.

## CI at 0b2a0b7

Every job ended; none red. Run 49747556154: `plan`, `rules`, `commit-authors`, `quick check`, `quick build`,
`quick journeys` (Chromium), `quick gate`, all success; the `docs only` matrix placeholder skipped, as on any run
that is not docs only. Run 49747556238: `commit-authors`, success. Run 49747556196: `preview`, success.

## Findings

No Important finding.

**N1. UNIT:** `src/examples/list.ts`, the row's line. **TAG:** Nit. **REQUIREMENT:** the drunk-grandma test (nothing
that needs explaining). **REASON:** the line says "Switch editions ... or break a save", but in the Site's frame on the
smallest phone the pane with those buttons is not on show (P2), so the line names controls the visitor cannot find there.
Same as N1 of step 9's row audit. **EVIDENCE:** `small-phone-3.5s.png`. **EXPECTED:** the line and the frame agree.
**FIX:** none here; it goes away when P2's row is built. Leave the line as it is.

**P1. UNIT:** `tests/journeys/examples.journey.ts`. **TAG:** Pre-existing. **REQUIREMENT:** criterion 10, "its frame
loads". **REASON:** the journey checks the frame against a stand-in host (`tests/journeys/page.ts`), for the first and
last rows only, so a row whose example is missing on the Worker would pass. It is P1 of steps 8's and 9's row audits,
unchanged. **EVIDENCE:** the code; covered here by hand (the real address answers 200 and draws its cover).
**EXPECTED:** a test that fails when an example is not on the Worker. **FIX:** the queue row those audits asked for,
if there is none yet. Only that file.

**P2. UNIT:** the examples frame (Examples and the shell, not this repo). **TAG:** Pre-existing, already queued as
"Small phone: the examples frame", and the computer case is the known item for step 10's design round. **REASON:** at
360 wide the pane beside the game is not on show in the frame (only the cover, "Tap a button" and the controls
strip); at 390 wide it shows but squeezed to about 120 px ("Break my newest save" on four lines, "Standard"'s ring at
the pane's edge, the top bar's name cut to "One mor..."); on the computer (1440 by 900) the pane is about 205 px wide and "Deluxe" runs past its right edge ("Del"),
and "Break my newest save" wraps to two lines. **EVIDENCE:** `small-phone-3.5s.png`, `phone-3.5s.png`,
`computer-3.5s.png`. **EXPECTED:** the edition buttons and the break button are whole and reachable in the frame, or
the frame sends the visitor to "Play full screen". **FIX:** in the queued row and step 10's design round
(`examples/core/one-more-episode/pane.ts`, Examples), not in this pull request.
