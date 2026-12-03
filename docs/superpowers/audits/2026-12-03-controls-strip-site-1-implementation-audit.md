# Site #163, controls strip frame (CB-3): implementation audit 1

- Current task: the one review of Site #163 (lane 2) at `0be6e43`.
- Last commit: none of mine on the pull request; this file is the only thing this review writes.
- Next step: recheck the final head after the builder cherry-picks this file (no new commit for that).
- Open decisions: none.

**`0be6e43` PASS** (0 Important, 2 Nit, 1 Pre-existing). Reviewer: Fable 5.2, medium. Written 2026-12-03T01:52Z.

Read from `main` (`320aa50`): `REVIEW.md` (no lessons yet), `docs/superpowers/features.md`. Spec: Framework
`docs/superpowers/specs/2026-12-02-controls-banner-design.md` at `08d2b1c`, criterion 18 and the CB-3 row. Diff: 2
files, `src/styles.css` (+15 −2) and `tests/journeys/examples.journey.ts` (+30 −2). Site is not in Graphify, and the
diff changes no exported symbol; `## Reaches` names the three CSS rules, both kinds of page and the journey, which is
all there is.

## What ran, at `0be6e43`

| Check | Result |
| --- | --- |
| `pnpm lint` | pass (65 files) |
| `pnpm typecheck` | pass |
| `pnpm test:node` | 119 passed, 11 files (feature map test included) |
| `pnpm build` | pass; the built CSS keeps `container-type` and `@container (width>=722px)` |
| `examples.journey.ts`, Chromium, local | 8 passed |
| The same journey with `main`'s `src/styles.css` | fails by itself at all three sizes: off by 149.25, 148.63, 148.38 px |
| CI on the head | all green: quick check, quick build, quick journeys, quick gate, preview, rules, commit-authors |
| WebKit and Firefox, by this review | assumed to pass, not tested (not in this container; CI's journeys job is green) |
| A real phone or tablet | assumed to pass, not tested (browser profiles only) |

## Criterion 18, measured inside the frame on the live preview

`https://pr-163-automata-site-preview.ruken-beta.workers.dev`, whose `/version.txt` answers `0be6e43…`. The real
examples from the examples preview Worker, no stand-in. Each row was looked at four times: 0.5 s and 3.5 s after
loading, then "Tap to try" (touch) or "Click to try" (mouse) pressed, and 0.5 s and 3.5 s after that. The numbers are
the same at all four looks, on the home page and on `/examples/move-with-anything/`, with no console error.

| Size | Example | Bar | Game box | Picture | Band above / below | Strip |
| --- | --- | --- | --- | --- | --- | --- |
| Small phone, 390 × 844, touch | 340 × 339 | 0 → 52 | 52 → 243, 340 × 191 | 339.55 × 191 | 0 / 0 | 243 → 339, 96, shown, Touch |
| Tablet, 820 × 1180, touch | 522 × 442 | 0 → 52 | 52 → 346, 522 × 294 | 522 × 293.63 | 0.19 / 0.19 | 346 → 442, 96, shown, Touch |
| Computer, 1440 × 900 | 662 × 520 | 0 → 52 | 52 → 424, 662 × 372 | 661.33 × 372 | 0 / 0 | 424 → 520, 96, shown, Keyboard and mouse |
| Wide, 2560 × 1440 (extra) | 662 × 520 | 0 → 52 | 52 → 424 | 661.33 × 372 | 0 / 0 | 96, shown |

16 by 9 of 340, 522 and 662 is 191.25, 293.63 and 372.38: every game box is within 0.4 px. The strip starts on the
slide for the device in use. The page never scrolls sideways (scroll width equals the viewport at every size), and the
example itself does not scroll inside the frame (340 × 339, 522 × 442, 662 × 520).

The 64 px rule: no real size reaches it (the column stops at 664 px, checked at 2560 wide), so the column was made
wide by hand on the preview. Column 721: example 719 × 552, strip 96. Column 722: example 720 × 521, strip 64, game
720 × 405 exactly. Column 900: example 898 × 621, strip 64, game 898 × 505. The site's line (722 px of column) and the
shell's (720 px of example) meet at the same pixel.

Criteria 1, 2 and 3 of the pull request and criterion 18 of the spec: met.

## Order in `REVIEW.md`

1. Acceptance criteria: met (above).
2. Reaches: complete; the tests listed ran here and in CI.
3. Feature map: the four examples journeys keep their rows and their test names; `tests/docs/feature-map.test.ts`
   passes.
4. Standing rules: no copy changed; no new control; no two controls overlap in the site's own page (the frame only
   grows downward and pushes the title and buttons down); keyboard journey passes; this repo keeps no approved
   pictures, so no picture approval is due. Commit by McThayDT, with its `Checked:` line; the body ends "Requested by
   **McThayDT**"; no live-state file left on the branch.
5. Changed check: "16 by 9, as wide as its column" became `fitsBarGameAndStrip`. Named in the body with the reason,
   and right: the frame is no longer 16 by 9 by design, the game inside it is. The new check still holds the column
   width (within 1 px) and is stricter on height.

## Findings

UNIT: `tests/journeys/examples.journey.ts` (`exampleBar`, `stripFor`, `smallestGame`). TAG: Nit. REQUIREMENT: "a
check is a test that fails by itself" (criterion 3). REASON: the journey measures the frame against a still stand-in
and its own copy of the shell's numbers (52, 96, 64, 720, 120), so "no black band with the real example" is proven
only by a person's look; if the shell changes a number, this journey stays green. EVIDENCE: `tests/journeys/page.ts`
answers the examples' address with a blank page; lines 46 to 50 of the journey. EXPECTED: one place that fails when
the real example no longer fills the frame. FIX: when this file is next touched, either read the numbers from the
shell's package or add one look at the real example on the preview; `tests/journeys/` only.

UNIT: `src/styles.css`, `@container (min-width: 722px)`. TAG: Nit. REQUIREMENT: criterion 18 ("64 px from there").
REASON: the rule is right (measured above by hand) but no size in the journeys reaches it, so nothing fails if it
breaks. EVIDENCE: the column is 664 px at 1440 and at 2560 wide. EXPECTED: a check at the line once a page can be that
wide. FIX: add the size to the journey in the pull request that first widens the column; `tests/journeys/` only.

UNIT: the examples' first screens in a short game box (Examples repo and the shell, not this diff). TAG: Pre-existing.
REQUIREMENT: one main action visible without scrolling (`visual-check`, step 1). REASON: on the small phone, after
"Tap to try", "Pick your language" shows English and the top edge of Español, and "Go on" is under the strip; on the
tablet "Go on" is half faded at the box's edge; on the phone the menu of Move with anything is cut the same way.
EVIDENCE: `small-phone-home-4-play-3.5s.png`, `tablet-home-4-play-3.5s.png`, `small-phone-move-4-play-3.5s.png`; the
lowest thing drawn in the game is at 337.9 px (phone, home) and 366.8 px (phone, move) against a box that ends at
243. EXPECTED: the main action of each first screen shows inside a 340 × 191 box. FIX: none here. This change makes
it better, not worse (the phone's game box was 130 px high on `main`, now 191). The builder reported it, and the Site
queue row "Small phone: the examples frame is 325 x 182 px…" covers it; that row's numbers are now 340 × 339 with a
191 px game, and the fix belongs to the examples' layout.

Not a finding: on the computer look the example says "This device has no graphics card the game can use" over its
menu. That is this container, which has none.

## Pictures

Project files, `audits/controls-strip-site-screens-0be6e43/`: 32 timed looks (`<size>-<page>-1-first-0.5s`,
`-2-first-3.5s`, `-3-play-0.5s`, `-4-play-3.5s`), three forced-column looks and `log.json` with every measurement.
For viewing, not keeping.
