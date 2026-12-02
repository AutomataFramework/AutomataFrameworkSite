Current task: review of Site #161 (the examples block stops saying "Running. Try it."), round 1.
Last commit: examined 553db75 (2026-12-02 14:51 UTC).
Next step: none on a pass; recheck only a fix diff if the builder sends one.
Open decisions: none.

# Site #161, implementation audit 1

**553db75 PASS** (0 important, 2 nits, 1 pre-existing)

Reviewer: Fable 5.2, medium. Lane 2 (`src/`). `REVIEW.md` and the feature map were read from `main` (8c1f584).
The Site is not in Graphify, so reaches were checked by a search of the tree. Examples #62 merged at
2026-12-02 14:38 UTC (cd1c434), so the examples the site frames now wait under "Click to try"; until this
merges the live block says "Running. Try it." over an example that is not running.

## What ran, at 553db75

- `pnpm lint`: 65 files, clean. `pnpm typecheck`: clean. `pnpm test:node`: 119 pass (11 files).
- CI on 553db75: quick gate, quick check, quick build, quick journeys, rules, plan, commit-authors and preview
  all success.
- Not run by me: `pnpm build` and the journeys on this machine; CI's quick build and quick journeys ran them.
- The preview (https://pr-161-automata-site-preview.ruken-beta.workers.dev) driven in Chromium (SwiftShader) at
  small phone 375x667, tablet 820x1180 (both touch) and computer 1440x900, the home page and each of the 3
  example pages, with the frame served by the Examples #62 build (98ffd13). Emulated sizes and touch, not real
  devices: real phone and tablet are assumed to pass, not tested. WebKit and Firefox were not walked. Screens
  and `log.json`: project files `audits/site-not-running-screens-553db75/`.

## Acceptance criteria

1. The block never says "running": PASS. The new test in `tests/examples/block.test.ts` passes, and on the
   preview the block's words and markup hold no "running" on all 4 pages at all 3 sizes. The line above the
   frame now reads only "START HERE".
2. The frame's name is the example's name: PASS ("The page around the game", "Open a window", "Move with
   anything"), in `block.test.ts`, `examples.journey.ts` and on the preview.
3. Lint, typecheck, unit tests, examples and home journeys: PASS (above, and CI).

## Reaches

`examplesBlock` is the one changed export; its callers are the home page and the example pages, both in the
body. `.running` and `@keyframes blink` are used nowhere else in `src/`, `functions/` or `tests/` (searched at
553db75). No caller left out.

## Feature map

Every examples journey still has its test. No row was added or lost.

## The walk, frame on the Examples #62 build

Each row was seen on the home page and the 3 example pages, at small phone, tablet and computer.

| Step | Result |
| --- | --- |
| No "Running. Try it." line; nothing blinks above the frame | PASS |
| The frame shows the bar and the dimmed first frame under "Click to try" ("Tap to try" with touch) | PASS |
| Nothing moves while it waits: tick 0, looked at 1.5 s apart | PASS |
| The play button and its words fit inside the frame under the bar | PASS (small phone: frame 325x182, button 61 to 133 px, words to 173 px) |
| One click or tap starts it; Open a window plays (ticks 34 to 217 in 3 s) | PASS |
| Full screen from inside the frame fills the screen and comes back | PASS (the frame allows it) |
| Mute inside the frame turns on and off | PASS |
| The line above, the frame, the words under it and the list do not overlap | PASS |
| No page errors | PASS |

## Findings

No Important finding.

UNIT: `tests/journeys/examples.journey.ts`, `home.journey.ts`, `page.ts` and the feature map row. TAG: Nit.
REQUIREMENT: none. REASON: comments, one test name and one feature map row still say the picked example is
"running" ("the home page shows the examples above the waitlist, the first one running"). EVIDENCE: a search
for "running" at 553db75. EXPECTED: they say it waits, or is picked. FIX: rename the test and its row together
(the feature map test ties them) when `examples.journey.ts` is next touched.

UNIT: the block's two buttons beside the frame's bar. TAG: Nit. REQUIREMENT: one main action per screen.
REASON: the page's "Play full screen" and "See its files" now sit under a bar that has its own Full screen and
See the code, and the yellow "Play full screen" competes with the yellow "Click to try". EVIDENCE:
`computer-open-a-window-1-waiting.png`. EXPECTED: one way to do each. FIX: the owner's choice, since the two
buttons are from the owner's mockup; nothing in this pull request.

UNIT: the frame on a small phone. TAG: Pre-existing. REQUIREMENT: big obvious buttons. REASON: at 375 px the
frame is 325x182. The shell's menu is taller than that, so after the tap "New game" and "Controls" are below
the frame's edge until the card inside is scrolled; with the bar's 52 px only a 49 px strip of the card shows.
The frame was this size before; Examples #62's bar made it tighter. EVIDENCE:
`phone-frame-pr62-move-with-anything-after-press.png`; the card needs 246 px and has 49 px. EXPECTED: on a
phone the first button after the tap is in view. FIX: a taller frame on phones in `src/styles.css`, or the tap
goes straight to full screen on a phone; a queue row.
