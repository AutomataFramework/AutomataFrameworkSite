26e099d PASS

- Current task: the one review of Site pull request #177 (the "Change it live" row, its page and share picture, and
  the rows' unit line), lane 2, at 26e099d.
- Last commit: 26e099d (the commit read; this file is the only thing this reviewer commits), 2026-12-16 02:03 UTC.
- Next step: the builder cherry-picks this commit (McThayDT as author and committer), marks the pull request ready and
  queues the merge. The full run (WebKit and Firefox) must end green before the merge.
- Open decisions: none.

# Site row for the Change it live example (S9-3), implementation audit 1

Reviewer: Fable 5.2, medium, fresh, 2026-12-16 02:01 to 02:03 UTC. Read from `main` (3d0e9ec): `REVIEW.md` and
`docs/superpowers/features.md`; then the body of #177 and the whole diff `origin/main...26e099d` (4 files, 33 added, 0
removed, one commit). Spec: Framework `docs/superpowers/specs/2026-12-09-step-9-content-files-design.md`, criterion
17. The Site is not in Graphify, so callers were found by search. 0 Important, 1 Nit, 2 Pre-existing.

## What ran, at 26e099d (Node 22.23.5 here, Chromium)

- `pnpm install --frozen-lockfile`; `pnpm test:node` 11 files, 127 pass; `pnpm lint` 71 files, clean;
  `pnpm typecheck` clean; `pnpm build` writes `dist/examples/change-it-live/index.html`.
- One change made by hand and put back, red as it should be: the row's slug spelt wrong in `src/examples/list.ts`.
  `vitest run tests/examples/block.test.ts`: 2 failed of 9 ("step 9's example, change-it-live, is under Menus and
  screens right after record-and-replay": `change-it-live has a row: expected -1 to be greater than -1`; and "every
  example in the list has its page and share picture, and every page is in the list").
- `cmp examples/change-it-live/index.html examples/record-and-replay/index.html`: identical.
  `public/examples/change-it-live.png` is 1200 by 630, as step 8's is.
- By hand with Playwright on the pull request's preview (`https://pr-177-automata-site-preview.ruken-beta.workers.dev`,
  whose `/version.txt` reads 26e099d02aa3e177918ec55d3788d740eded5bd8) at 390 by 844, 820 by 1180 and 360 by 640 by
  touch, and 1440 by 900. Pictures, seen 0.5 s and 3.5 s in, and `log.json` are in
  `/mnt/project-files/audits-step-9-site-review/`.

## Criterion 17

| Part | Result | Evidence |
| --- | --- | --- |
| A row after step 8's | PASS | `src/examples/list.ts`: `change-it-live` follows `record-and-replay` under "Menus and screens"; on the preview the list has 9 links, this one last, at all four sizes |
| Shown as that row is | PASS | one more entry of the same table, drawn by the same code; 44 px tall (125 px wide on the phones, 207 px on tablet and computer); page file identical to step 8's; share picture the same size |
| Preview builds only | PASS | no workflow file in the diff; the frame's address is the examples preview Worker |
| A test that the row is there | PASS | the new table line, red without the row (above), green with it |
| and its frame loads | PASS | `examples.journey.ts` "picking an example opens its own page, with it picked" takes `EXAMPLES.at(-1)`, now this row; green in `quick journeys`. By hand, against the real Worker: the frame's address is `https://automata-examples-preview.ruken-beta.workers.dev/change-it-live/`, it answers 200, and the cover ("Click to try" on the computer, "Tap to try" by touch) shows inside the frame at all four sizes; title "Change it live: an Automata example"; 0 console errors, 0 failed requests |

"See its files" points at `examples/core/change-it-live` on Examples `main`, which answers 200.

## Reaches

Every reader of `GROUPS` and `EXAMPLES` found by search is in the body: `src/examples/block.ts`, `vite.config.ts`,
`tests/examples/block.test.ts`, `tests/journeys/examples.journey.ts`, `tests/journeys/hosting.journey.ts`,
`tests/journeys/home.journey.ts`. The body also lists `tests/journeys/page.ts`, which reads the examples' host from
the same file, not the list: more than is owed, nothing left out. No exported shape changed. The tests listed ran (CI
below). Feature map: the four "examples" journeys, the home keyboard walk and "every page is sent with its safety
headers" each still have their test; no new journey.

## The changed test

`tests/examples/block.test.ts`: one line added to the steps' table. Nothing removed or weakened.

## Standing rules

- Plain words: "Pick a level from the list, or type in its file, and the game changes as you play. A mistake shows
  which line it is on." PASS (see N1 for the small phone).
- No two controls overlap: the 9 list links and the two buttons measured at 360, 390, 820 and 1440 wide, 0 overlaps;
  no sideways scroll on the home page or the example's page at any of them. PASS.
- Keyboard: on the preview, Tab from the first row reaches "Change it live" with a solid 3 px ring at all four sizes,
  and Enter opens its page; the journeys' keyboard walks are green in Chromium at this head. PASS.
- No new UI: the row uses the list's look, so no mockup was owed. PASS.
- The picture is new, not changed: the example in play with "Busy day" picked (top bar, "Stars 0 / 9", pause, the
  white square, nine yellow stars, the level file's text, "All good. The game is using this now.", the controls
  strip), no private name. It goes on step 9's screens page.
- Identity: the one commit is authored and committed by McThayDT with a `Checked:` line and no other trailer; the body
  starts with the two attribution lines, holds the preview link line and ends with "Requested by **McThayDT**". No
  live-state file on the branch. PASS.
- KISS, DRY, YAGNI: one table entry; the page and build entry come from the table; nothing built ahead. PASS.

## Edge cases

- Leaving mid-request: ran, at all four sizes. With the examples host held 3 s, opened the example's page and left by
  "Put your name on the waitlist" before the frame loaded: landed on `/#join` with "Be first in line." showing, 0 page
  errors. PASS.
- Slow or failed network: ran, at all four sizes. With the examples host cut off, the page still shows its heading
  "Change it live" and all 9 rows, 0 page errors. PASS.
- The smallest phone: ran. 360 by 640 by touch: 9 rows, the new one 125 by 44 px, 0 overlaps, no sideways scroll on
  either page; its page opens with the right title and the frame's cover. PASS for the row (inside the frame, see P2).
- WebKit: not run at this head. A draft's run is Chromium only and this container has no WebKit. The job that runs it
  is `journeys` in the full run, when the pull request is ready and in the merge queue; it must end green before the
  merge. The diff adds one table entry and no new code a browser runs.

## CI at 26e099d

Every job ended; none red. Run 49697707609: `plan`, `rules`, `commit-authors`, `quick check`, `quick build`,
`quick journeys` (Chromium), `quick gate`, all success; the `docs only` matrix placeholder skipped, as on any run that
is not docs only. Run 49697707627: `commit-authors`, success. Run 49697707702: `preview`, success.

## Findings

No Important finding.

**N1. UNIT:** `src/examples/list.ts`, the row's line. **TAG:** Nit. **REQUIREMENT:** the drunk-grandma test (nothing
that needs explaining). **REASON:** the line promises "or type in its file", but in the Site's frame on a small phone
the file's text is not on show (P2), so the line names something the visitor cannot find there. **EVIDENCE:**
`small-phone-3.5s.png`. **EXPECTED:** the line and the frame agree. **FIX:** none here; it goes away when P2's row is
built. Leave the line as it is.

**P1. UNIT:** `tests/journeys/examples.journey.ts`. **TAG:** Pre-existing. **REQUIREMENT:** criterion 17, "its frame
loads". **REASON:** the journey checks the frame against a stand-in host (`tests/journeys/page.ts:13`), for the first
and last rows only, so a row whose example is missing on the Worker would pass. It is P1 of step 8's row audit,
unchanged. **EVIDENCE:** the code; covered here by hand (the real address answers 200 and draws its cover).
**EXPECTED:** a test that fails when an example is not on the Worker. **FIX:** the queue row step 8's audit asked
for, if there is none yet. Only that file.

**P2. UNIT:** the examples frame on a phone (Examples and the shell, not this repo). **TAG:** Pre-existing, already
queued as "Small phone: the examples frame". **REASON:** as for every row, the cover's play button is cut by the top
bar in the short frame. New with this example, and worth a line on that row: at 390 wide the pane beside the game is
squeezed (the drop-down reads "Caln", four lines of the file show, "All good." wraps to about a word a line), and at 360 wide
the pane is not on show at all. **EVIDENCE:** `phone-3.5s.png`, `small-phone-3.5s.png`. **EXPECTED:** the list and
the file's text can be reached in the frame on a phone, or the frame sends phones to "Play full screen". **FIX:** in
the queued row and step 9's design round, not in this pull request.
