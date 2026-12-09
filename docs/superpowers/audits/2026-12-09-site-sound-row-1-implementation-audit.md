# Site row for the Music and sounds example (S6-3), implementation audit 1

- Current task: the one review of Site pull request #170 (the "Music and sounds" row and the feature-map check, both
  ways), lane 2.
- Last commit: judged 5a1d489 (the pull request's head); this file is the only thing this branch adds.
- Next step: the builder adds the missing reader to `## Reaches` (F1, body only), cherry-picks this file and names the
  new head; the reviewer rechecks that in words. The full run (WebKit and Firefox) must end green before the merge.
- Open decisions: none.

**5a1d489 FAIL: 1 important**

Reviewer: Fable 5.2, medium, a fresh look at this repo, 2026-12-09 09:31 to 09:36 UTC. Read from `main`: `REVIEW.md`,
`CLAUDE.md`, `docs/superpowers/features.md`, `docs/superpowers/queue.md`. Spec: Framework `main`,
`docs/superpowers/specs/2026-12-09-step-6-sound-design.md`, criterion 24. Site is not in Graphify, so callers were
found by search. The code is sound and every check is green; the one Important finding is a line missing from the
pull request's body.

## What ran, at 5a1d489 (Node 22.23.5, Chromium 1243)

- `pnpm install --frozen-lockfile`; `pnpm lint` (68 files, clean); `pnpm typecheck` clean; `pnpm test:node` 11 files,
  123 pass; `pnpm build` writes `dist/examples/music-and-sounds/index.html`.
- Three changes made by hand and put back, each run red as it should:
  - the map row "The build says which commit it was made from" removed: `tests/journeys/hosting.journey.ts has the
    test "the build says which commit it was made from", which no row names.`
  - the row's title cut to "picking an example opens its own page" (words the file still holds): the row is named as
    having no such test, and the real test as having no row.
  - the `music-and-sounds` entry removed from `src/examples/list.ts`: `tests/examples/block.test.ts` fails ("every
    example in the list has its page and share picture, and every page is in the list").
- By hand with Playwright on the pull request's preview (`https://pr-170-automata-site-preview.ruken-beta.workers.dev`,
  whose `/version.txt` reads 5a1d4893174b33285cd122a325c5aa1b01a4bfe6) at 390 by 844 (touch), 820 by 1180 (touch),
  1440 by 900 and 360 by 640 (touch): 16 pictures in `/mnt/project-files/audits-step-6-site-row-review/`. At the three
  sizes of the device matrix: picked "Music and sounds" in the list, its page opened, "Click to try", "New game", play
  seen 0.5 s and 3.5 s apart with "Stars 0" and "♫ Garden" at both; 0 page errors, no answer of 400 or more.
- The fix commit 5a1d489 (G19's N1) read on its own: `titlesIn` now reads a body that is async or not, an arrow or a
  `function`, and `test.fixme`, `test.skip`, `test.only`, `test.fail`, `test.slow`; `test.step`, `test.describe`,
  `test.skip(condition, 'why')` and `page.on('…', …)` are still not tests. Its new case covers each form. The real
  map still passes: 21 journey tests, 21 rows.

## Criterion 24

| Part | Result | Evidence |
| --- | --- | --- |
| A row after step 5's | PASS | `src/examples/list.ts`: `music-and-sounds` follows `save-and-come-back` under "Menus and screens"; on the preview the list has 6 links, this one last, at all sizes |
| Shown as that row is | PASS | row 44 px tall (158 px wide on the phone, 207 px on tablet and computer), page file identical to `save-and-come-back/index.html` (`cmp`), share picture 1200 by 630 like the other five, served as `image/png` |
| Preview builds only | PASS | no workflow file in the diff; the frame's address is the examples preview Worker |
| A test that the row is there and its frame loads | PASS | `tests/examples/block.test.ts` (red without the row, above); `examples.journey.ts` "picking an example opens its own page, with it picked" takes `EXAMPLES.at(-1)`, now this row; green in `quick journeys` at all three sizes |
| The check fails when a journey test has no row | PASS | red run above |
| A row's title is matched as a test's own title | PASS | red run above; unit case "a row's title must be a test's own title, not words found elsewhere in the file" |
| Any row or test found missing is added | PASS | none was missing: 21 and 21 |

## Findings

**F1. UNIT:** the pull request body, `## Reaches`. **TAG:** Important. **REQUIREMENT:** `REVIEW.md` Order 2 ("every
changed exported symbol's callers are listed … A caller left out is Important"). **REASON:** `EXAMPLES` has a fifth
reader the body does not list. **EVIDENCE:** `tests/journeys/hosting.journey.ts:4` imports `EXAMPLES` and line 13
asks every example's page for its safety headers, so the new page is now in that test; the body lists only
`src/examples/block.ts`, `vite.config.ts`, `tests/examples/block.test.ts` and `tests/journeys/examples.journey.ts`.
The test itself ran and passed (`quick journeys`, "every page is sent with its safety headers, each once"), and the
preview sends the new page with all three headers, so nothing is broken. **EXPECTED:** the body names every reader.
**FIX:** add `tests/journeys/hosting.journey.ts` to the readers in `## Reaches`. Body only; no file changes. (#169's
body had the same gap.)

**N1. UNIT:** `docs/superpowers/features.md`, its opening lines. **TAG:** Nit. **REASON:** it still says the check
"fails when a row names a file or a test that is not there"; it now also fails when a journey test has no row.
**FIX:** one sentence, when that file is next touched.

**N2. UNIT:** `tests/docs/feature-map.test.ts`, `titlesIn`. **TAG:** Nit. **REASON:** two forms no journey uses
today are still not read: a test given a details object before its body (`test('x', { tag: '@slow' }, async …)`) and
a parked test with no body (`test.fixme('x')`). The other way, a bare helper call whose first argument is a string
and second an arrow would be read as a test; that fails loudly, which is the safe side. **FIX:** none now (nothing
uses these forms); widen it when one appears.

**P1. UNIT:** the example's top bar (Examples and the Framework shell, not this repo). **TAG:** Pre-existing.
**REASON:** on a small phone the bar cuts the name to "Music and soun…" (G19's N2; seen here at 390 and 360 wide).
Not from this diff: the name is the first long enough to show it. **FIX:** a queue row in the repo that owns the bar.

**P2. UNIT:** the examples frame on the smallest phone. **TAG:** Pre-existing, already queued. **REASON:** at 360 by
640 by touch the example's "Turn your screen sideways" card does not fit the frame, and "Play upright anyway" is cut
at the frame's edge (`smallest-2-after.png`). This is the queue's "Small phone: the examples frame" row, folded into
step 10. No new row needed.

**Note for the screens page.** `public/examples/music-and-sounds.png` is a new picture, not a changed one: it shows
the example in play (top bar, "Stars 1", "♫ Garden", pause, the two rooms, the controls strip) and no private name.
It goes on step 6's screens page with the slice's other pictures.

## Standing rules

- Plain words: "Walk from the garden into the cave and hear the music change. Stars chime. Turn each kind of sound up
  or down in Sound." PASS.
- No two controls overlap: the 6 list links measured at 360, 390, 820 and 1440 wide, 0 overlaps; no sideways scroll
  on the example's page at any of them. PASS.
- Keyboard: `examples.journey.ts` "the keyboard reaches every example with a ring you can see" green in Chromium at
  this head; it walks every row, this one included. PASS.
- Identity: both commits authored and committed by McThayDT, each with a `Checked:` line; the body's last line is
  "Requested by **McThayDT**". No live-state file on the branch. PASS.
- KISS, DRY, YAGNI: the row is one table entry; the check stays one pure function fed by a reader. PASS.

## Edge cases

- Leaving mid-request: ran. Opened the example's page and left for the home page before it loaded, 10 times at 360 by
  640: 10 of 10 the home page came back whole, 0 page errors. PASS.
- Slow or failed network: ran. With the examples host cut off, the page still shows its name and the waitlist link, 0
  page errors, no sideways scroll (`net-cut.png`). With every answer from that host held 4 s, the page's own words
  show within 0.7 s (`net-slow4s.png`). PASS.
- The smallest phone: ran. 360 by 640 by touch: the row is 158 by 44 px, 0 overlaps, no sideways scroll. The cut card
  inside the frame is P2, pre-existing. PASS.
- WebKit: not run at this head. A draft's run is Chromium only and this container has no WebKit. The job that runs it
  is `journeys` in the full run that starts when the pull request is marked ready for review; it must end green
  before the merge.

## CI at 5a1d489

Run 48271746741: `plan` success, `rules` success, `commit-authors` success, `quick check` success, `quick build`
success, `quick journeys` success (Chromium, 44 passed and 1 skipped; the skipped one is
`live.journey.ts`, which runs only against the live address), `quick gate` success, `docs only` skipped (not a
docs-only change). Run 48271747412: `commit-authors` success. Run 48271746935: `preview` success. No job red.
