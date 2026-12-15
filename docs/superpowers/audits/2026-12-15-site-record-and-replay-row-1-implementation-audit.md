b9c62da PASS

- Current task: the one review of Site pull request #176 (the "Record and replay" row, its page and share picture, and
  the rows' unit case), lane 2, at b9c62da.
- Last commit: b9c62da (the commit read; this file is the only thing this reviewer commits), 2026-12-15 22:23 UTC.
- Next step: the builder cherry-picks this commit (McThayDT as author and committer), marks the pull request ready and
  queues the merge. The full run (WebKit and Firefox) must end green before the merge.
- Open decisions: none.

# Site row for the Record and replay example (S8-3), implementation audit 1

Reviewer: Fable 5.2, medium, fresh, 2026-12-15 22:20 to 22:23 UTC. Read from `main` (8dc9755): `REVIEW.md` and
`docs/superpowers/features.md`; then the body of #176 and the whole diff `origin/main...b9c62da` (4 files, 46 added, 7
removed, one commit). Spec: Framework `docs/superpowers/specs/2026-12-09-step-8-record-and-replay-design.md`,
criterion 26. The Site is not in Graphify, so callers were found by search. 0 Important, 0 Nit, 2 Pre-existing.

## What ran, at b9c62da (Node 22.23.5 here, Chromium 1243)

- `pnpm install --frozen-lockfile`; `pnpm test:node` 11 files, 126 pass; `pnpm lint` 70 files, clean;
  `pnpm typecheck` clean; `pnpm build` writes `dist/examples/record-and-replay/index.html`.
- One change made by hand and put back, red as it should be: the row's slug spelt wrong in `src/examples/list.ts`.
  `vitest run tests/examples/block.test.ts`: 2 failed of 8 ("step 8's example, record-and-replay, is under Menus and
  screens right after say-hello": `record-and-replay has a row: expected -1 to be greater than -1`; and "every example
  in the list has its page and share picture, and every page is in the list").
- `cmp examples/record-and-replay/index.html examples/say-hello/index.html`: identical.
  `public/examples/record-and-replay.png` is 1200 by 630, as step 7's is.
- By hand with Playwright on the pull request's preview (`https://pr-176-automata-site-preview.ruken-beta.workers.dev`,
  whose `/version.txt` reads b9c62da5738453f3a835f7bac7c6e6f5e7bbc85b) at 390 by 844, 820 by 1180, 1440 by 900, and
  360 by 640 by touch. Pictures, seen 0.5 s and 3.5 s in, are in `/mnt/project-files/audits-step-8-site-review/`.

## Criterion 26

| Part | Result | Evidence |
| --- | --- | --- |
| A row after step 7's | PASS | `src/examples/list.ts`: `record-and-replay` follows `say-hello` under "Menus and screens"; on the preview the list has 8 links, this one last, at all four sizes |
| Shown as that row is | PASS | the row is one more entry of the same table, drawn by the same code; 44 px tall (161 px wide on the phones, 207 px on tablet and computer); page file identical to step 7's; share picture the same size |
| Preview builds only | PASS | no workflow file in the diff; the frame's address is the examples preview Worker |
| A test that the row is there | PASS | the new table line, red without the row (above), green with it |
| and its frame loads | PASS | `examples.journey.ts` "picking an example opens its own page, with it picked" takes `EXAMPLES.at(-1)`, now this row; green in `quick journeys` at the three sizes. By hand, against the real Worker: the frame's address is `https://automata-examples-preview.ruken-beta.workers.dev/record-and-replay/`, it answers 200, and "Click to try" shows inside the frame over the gates and the flag at all four sizes; title "Record and replay: an Automata example"; 0 console errors, 0 failed requests |

The example's code link points at `examples/core/record-and-replay`, which is on Examples `main`.

## Reaches

Every reader of `GROUPS` and `EXAMPLES` found by search is in the body: `src/examples/block.ts`, `vite.config.ts`,
`tests/examples/block.test.ts`, `tests/journeys/examples.journey.ts`, `tests/journeys/hosting.journey.ts`,
`tests/journeys/page.ts`, `tests/journeys/home.journey.ts`. No exported shape changed. The tests listed ran (CI below).
Feature map: the four "examples" journeys, the home keyboard walk and "every page is sent with its safety headers"
each still have their test; no new journey.

## The changed test

`tests/examples/block.test.ts`: step 7's case became one table with a line per step. Step 7's line checks what the old
case did (a row, right after `music-and-sounds`, folder `core/say-hello`); nothing was weakened. The body names the
change and why. It is the fix for nit N2 of step 7's row audit.

## Standing rules

- Plain words: "Walk through three gates to the flag, then watch your round again: pause it, jump anywhere, or play it
  slow or fast." PASS.
- No two controls overlap: the 8 list links measured at 360, 390, 820 and 1440 wide, 0 overlaps; no sideways scroll on
  the home page or the example's page at any of them. PASS.
- Keyboard: on the preview, Tab from the first row reaches "Record and replay" with a solid ring at the three sizes;
  `examples.journey.ts` and `home.journey.ts` keyboard walks are green in Chromium at this head. PASS.
- No new UI: the row uses the list's look, so no mockup was owed. PASS.
- The picture is new, not changed: the example in play (top bar, "Gates 0 / 3", pause, the yellow square, three green
  gates, the red flag, the controls strip), no private name. It goes on step 8's screens page.
- Identity: the one commit is authored and committed by McThayDT with a `Checked:` line; the body starts with the two
  attribution lines, holds the preview link line and ends with "Requested by **McThayDT**". No live-state file on the
  branch. PASS.
- KISS, DRY, YAGNI: one table entry; the page and build entry come from the table; nothing built ahead. PASS.

## Edge cases

- Leaving mid-request: ran. At 390 by 844, with the examples host held 3 s, opened the example's page and left by
  "Put your name on the waitlist" before the frame loaded: landed on `/#join` with "Be first in line." showing, 0 page
  errors. PASS.
- Slow or failed network: ran. With the examples host cut off, the page still shows its heading "Record and replay"
  and all 8 rows, 0 page errors. PASS.
- The smallest phone: ran. 360 by 640 by touch: 8 rows, the new one 161 by 44 px, 0 overlaps, no sideways scroll on
  either page; its page opens with the right title and the frame's cover. PASS (inside the short frame, see P2).
- WebKit: not run at this head. A draft's run is Chromium only (`ci.yml` line 142) and this container has no WebKit.
  The job that runs it is `journeys` in the full run, when the pull request is ready and in the merge queue; it must
  end green before the merge. The diff adds one table entry and no new code a browser runs.

## CI at b9c62da

Every job ended; none red. Run 49661916686: `plan`, `rules`, `commit-authors`, `quick check`, `quick build`,
`quick journeys` (Chromium, 45 tests, on Node 24.21.0), `quick gate`, all success; the `docs only` matrix placeholder
skipped, as on any run that is not docs only. Run 49661934166: `commit-authors`, success. Run 49661916701:
`commit-authors`, cancelled: it started 22:20:15 UTC and was replaced by 49661934166, started five seconds later at
the same commit, which passed. Run 49661916724: `preview`, success.

## Findings

No Important finding, no Nit.

**P1. UNIT:** `tests/journeys/examples.journey.ts`. **TAG:** Pre-existing. **REQUIREMENT:** criterion 26, "its frame
loads". **REASON:** the journey checks the frame against a stand-in host (`tests/journeys/page.ts:13`), for the first
and last rows only, so a row whose example is missing on the Worker would pass. It is P2 of step 7's row audit,
unchanged. **EVIDENCE:** the code; covered here by hand (the real address answers 200 and draws its cover).
**EXPECTED:** a test that fails when an example is not on the Worker. **FIX:** a queue row if there is none yet: one
request test that every `playAddress(example)` answers 200. Only that file.

**P2. UNIT:** the examples frame on a small phone (Examples and the shell, not this repo). **TAG:** Pre-existing,
already queued. **REASON:** in the short frame the cover's "Click to try" and the keys hint sit over the gates
(`small-phone-3.5s.png`), as for every row. It is the queue's "Small phone: the examples frame" row. No new row.
