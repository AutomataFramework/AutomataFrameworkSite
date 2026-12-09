# Site row for the Say hello example (S7-3), implementation audit 1

- Current task: the one review of Site pull request #172 (the "Say hello" row, its page and share picture, a unit
  case, and the home keyboard walk's Tab cap), lane 2.
- Last commit: judged fb8c8e5 (the pull request's head); this file is the only thing this branch adds.
- Next step: the builder cherry-picks this file (McThayDT as author and committer) and names the new head; the
  reviewer rechecks that in words. The full run (WebKit and Firefox) must end green before the merge.
- Open decisions: none.

**fb8c8e5 PASS**

Reviewer: Fable 5.2, medium, a fresh look at this repo, 2026-12-09 17:56 to 18:04 UTC. Read from `main` (19cc068):
`REVIEW.md`, `CLAUDE.md`, `docs/superpowers/owner-rules.md`, `docs/superpowers/features.md`,
`docs/superpowers/queue.md`. Spec: Framework `main`, `docs/superpowers/specs/2026-12-09-step-7-languages-design.md`,
criterion 16. Site is not in Graphify, so callers were found by search. The critic's report (G18 MEETS at fb8c8e5) was
read after the diff; every line below is from this reviewer's own runs. No Important finding.

## What ran, at fb8c8e5 (Node 22.23.5, Chromium 1243)

- `pnpm install --frozen-lockfile`; `pnpm lint` (69 files, clean); `pnpm typecheck` clean; `pnpm test:node` 11 files,
  125 pass; `pnpm build` writes `dist/examples/say-hello/index.html`.
- One change made by hand and put back, run red as it should: the row's slug in `src/examples/list.ts` spelt wrong,
  so no `say-hello` row. `vitest run tests/examples/block.test.ts`: 2 failed of 7 ("step 7's example, Say hello, is
  under Menus and screens right after step 6's": `Say hello has a row: expected -1 to be greater than -1`; and "every
  example in the list has its page and share picture, and every page is in the list").
- `cmp examples/say-hello/index.html examples/music-and-sounds/index.html`: identical. `public/examples/say-hello.png`
  is 1200 by 630, as step 6's is.
- By hand with Playwright on the pull request's preview (`https://pr-172-automata-site-preview.ruken-beta.workers.dev`,
  whose `/version.txt` reads fb8c8e505caca1163419a09df7df381c4f828f7c) at 390 by 844 and 820 by 1180 (touch), 1440 by
  900, and 360 by 640 (touch). Pictures and logs (`log.json`, `log-play.json`) in
  `/mnt/project-files/audits-step-7-site-review/`. At the three sizes of the device matrix: picked "Say hello" in the
  list, its page opened, "Click to try", 日本語 picked, 次へ, プレイ, the right arrow held 1.5 s, seen 0.5 s and 3.5 s
  in.

## Criterion 16

| Part | Result | Evidence |
| --- | --- | --- |
| A row after step 6's | PASS | `src/examples/list.ts`: `say-hello` follows `music-and-sounds` under "Menus and screens"; on the preview the list has 7 links, this one last, at all four sizes |
| Shown as that row is | PASS | the same computed font, size, weight, colour and padding as step 6's row; 44 px tall (92 px wide on the phones, 207 px on tablet and computer); page file identical to step 6's; share picture the same size |
| Preview builds only | PASS | no workflow file in the diff; the live site is frozen (`this-repo`); the frame's address is the examples preview Worker |
| A test that the row is there | PASS | the new unit case, red without the row (above), green with it |
| and its frame loads | PASS | `examples.journey.ts` "picking an example opens its own page, with it picked" takes `EXAMPLES.at(-1)`, now this row; green in `quick journeys` at the three sizes. By hand: frame address `https://automata-examples-preview.ruken-beta.workers.dev/say-hello/` answers 200, title "Say hello: an Automata example" |
| It plays, looked at twice | PASS | tablet and computer: "スター 0" at 0.5 s, "スター 1" at 3.5 s, "こんにちは！スターを集めよう。" at both. Small phone: the square moved between the two pictures, "スター 0" at both (no star on its path in the short frame) |
| 日本語 letters come | PASS | `noto-sans-ja-400` and `-700` fetched once each, after the pick and not before, at all three sizes; the pictures show the letters, no blank boxes |
| The box keeps its size | PASS | frame 340 by 339 (phone), 522 by 442 (tablet), 662 by 520 (computer): the same after the pick and in play |
| Waitlist under the examples | PASS | `#join` starts below the block's end at all four sizes (owner rule 2026-12-02 13:27 UTC) |

## The Tab cap (16 to `EXAMPLES.length + 10`)

PASS. The journeys answer the examples host with a stand-in (`tests/journeys/page.ts:13`), so the frame is one stop
and the count is steady: traced on the preview before the frame's game loads, 17 stops after the wordmark (7 rows,
the frame, Play full screen, See its files, the waitlist link, email, the editor choices, Add me to the list, How we
keep your email, Privacy, Font licences). 7 + 10 = 17, the same zero slack 16 had with six rows. The cap only stops
a runaway loop; what judges is unchanged: a ring on every stop, then `licences` focused. The body names the changed
test and why (CI red at 5ab2da8, job 148520415966). Tying the cap to the list is DRY.

## Reaches

Every reader of `GROUPS` and `EXAMPLES` found by search is in the body: `src/examples/block.ts`, `vite.config.ts`,
`tests/examples/block.test.ts`, `tests/journeys/examples.journey.ts`, `tests/journeys/hosting.journey.ts`,
`tests/journeys/page.ts`, `tests/journeys/home.journey.ts`. No exported shape changed. The tests listed ran (CI
below). Feature map: the journeys touched (rows 15, 22 to 25) each still have their test; no new journey.

## Findings

No Important finding.

**N1. UNIT:** `tests/journeys/home.journey.ts`, the cap. **TAG:** Nit. **REASON:** `+ 10` is an unnamed number; the
next change to the waitlist's stops will not know to touch it. **FIX:** name it (for example `stopsAfterTheRows`)
with what it counts, when that file is next touched. (The critic's list 2, item 2.)

**N2. UNIT:** `tests/examples/block.test.ts`, the new case. **TAG:** Nit. **REASON:** a case per step ("step 7's
example ... right after step 6's") will grow by one each step and names steps, not behaviour. **FIX:** when the next
row is added, fold it into one case that holds the expected order of "Menus and screens". Only that file.

**P1. UNIT:** the example's cover (Examples and the Framework shell, not this repo), seen on the Site's home page.
**TAG:** Pre-existing. **REASON:** once the first example has loaded in the frame it takes the keyboard's focus, so
a person's first Tab on the home page lands inside the game, not on the wordmark. **EVIDENCE:** on the preview at
all three sizes, after the page went quiet, the first five Tabs read `IFRAME`, then "Play full screen"; the
wordmark and the seven rows were never reached going forward (`log-play.json`, `tabTraceFrameLoaded`). Before the
frame's game loads the trace starts at the wordmark. Not from this diff: the home page's frame is the first example,
which this change does not touch; the journeys do not see it because they answer the examples host with a stand-in.
**EXPECTED:** a page's frame does not take focus until the person presses "Click to try". **FIX:** a queue row in
the repo that owns the cover (do not focus on load when framed), with a Site journey that loads the real frame.

**P2. UNIT:** `tests/journeys/examples.journey.ts`. **TAG:** Pre-existing. **REASON:** "its frame loads" is checked
for the first and last rows only, against a stand-in host, so a row whose example is missing on the Worker would
pass. Step 6's row has the same gap. **FIX:** a queue row: one request test that every `playAddress(example)`
answers 200. (The critic's list 2, item 1.)

**P3. UNIT:** the example's top bar (Examples, for G17). **TAG:** Pre-existing. **REASON:** right after 日本語 is
picked the way on reads 次へ but the top bar's buttons still read "Full screen" and "Mute" (seen at all three
sizes); they change on the menu. **FIX:** already on the critic's list for Examples.

**P4. UNIT:** the examples frame on a small phone. **TAG:** Pre-existing, already queued. **REASON:** in the short
frame the greeting and the "no graphics card" notice cover much of the play area (`small-phone-05-play-0.5s.png`).
This is the queue's "Small phone: the examples frame" row, folded into step 10. No new row.

**Seen once, not repeated.** One answer of 500 from the preview for `assets/fraunces-latin-opsz-normal-*.woff2`
during the computer walk; the next request for it was 200, then 40 of 40 direct requests and 12 home page loads at
once gave no answer of 400 or more. The file is not in this diff. Noted, not a finding.

**Note for the screens page.** `public/examples/say-hello.png` is a new picture, not a changed one: the example in
play (top bar, "Stars 0", pause, the blue square, three stars, "Hello! Collect the stars.", the controls strip) and
no private name. It goes on step 7's screens page with the slice's other pictures.

## Standing rules

- Plain words: "Pick from six languages and every word changes, even in the middle of a game. Walk the square to
  collect the stars." PASS.
- No two controls overlap: the 7 list links measured at 360, 390, 820 and 1440 wide, 0 overlaps; no sideways scroll
  on the home page or the example's page at any of them. PASS.
- Keyboard: `examples.journey.ts` "the keyboard reaches every example with a ring you can see" and
  `home.journey.ts` "the keyboard reaches every link and field" green in Chromium at this head; both walk the new
  row. PASS (P1 is the frame's own, pre-existing).
- No new UI: the row uses the list's look, so no mockup was owed (owner rule 2026-12-08 13:10 UTC). PASS.
- Identity: the three commits are authored and committed by McThayDT, each with a `Checked:` line; the body's last
  line is "Requested by **McThayDT**"; the preview link line is there. No live-state file on the branch. PASS.
- KISS, DRY, YAGNI, separation of concerns: the row is one table entry; the page and build entry come from the
  table; nothing built ahead. PASS.

## Edge cases

- Leaving mid-request: ran. Opened the example's page and left for the home page before it loaded, 10 times at 360
  by 640: 10 of 10 the home page came back whole with 7 rows, 0 page errors. PASS.
- Slow or failed network: ran. With the examples host cut off, the page still shows "Say hello" and the waitlist
  link, 0 page errors, no sideways scroll (`net-cut.png`). With every answer from that host held 4 s, the page's own
  words show within 0.5 s (`net-slow4s.png`). PASS.
- The smallest phone: ran. 360 by 640 by touch: the row is 92 by 44 px, 0 overlaps, no sideways scroll; its page
  opens with the right title and frame. PASS (what happens inside the short frame is P4).
- WebKit: not run at this head. A draft's run is Chromium only and this container has no WebKit. The job that runs
  it is `journeys` in the full run that starts when the pull request is marked ready for review; it must end green
  before the merge. Touch and pad inside the frame: assumed to pass, not tested.

## CI at fb8c8e5

Run 48365694310: `plan` success, `rules` success, `commit-authors` success, `quick check` success, `quick build`
success, `quick journeys` success (Chromium, 45 tests; the one skipped is `live.journey.ts`, which runs only against
the live address), `quick gate` success, `docs only` skipped (not a docs-only change). Runs 48365694410 and
48366424197: `commit-authors` success. Run 48365694414: `preview` success. No job red, none still running.
