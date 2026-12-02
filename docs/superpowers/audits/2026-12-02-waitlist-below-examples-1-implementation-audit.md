Current task: review of Site pull request #158 (the waitlist moves below the examples), 5f268b0, lane 2.
Last commit: 5f268b0 examined; this file is the only thing this review commits.
Next step: the builder marks it ready and queues the merge once the full run is green.
Open decisions: none.

# Site #158, the waitlist below the examples: implementation audit, cycle 1

**5f268b0 PASS**

Reviewed 2026-12-02, about 13:32 to 13:36 UTC, by a fresh reviewer (Fable 5.2, medium). The Site is not in Graphify,
so reach was checked by a search of the tree. `REVIEW.md` was read from `main` (a78b409).

## What was checked

- The diff, `main...5f268b0`: 4 files, +14 −6. One commit, authored by McThayDT, with a `Checked:` line.
- The live preview, https://pr-158-automata-site-preview.ruken-beta.workers.dev, built from 5f268b0 (the bot's
  comment says so), in Chromium at small phone 390×844, small phone 360×740, tablet 820×1180 and computer 1440×900.
  Shots at 0.5 s and 3.5 s and the numbers below are in the project files under
  `audits/waitlist-below-examples-screens/` (`log.json` holds every number).

## The criteria

1. **Order: met.** `main`'s children are h1, p, `#examples`, `#join` at every size. `#join` starts 96px below the
   bottom of `#examples` each time: 1176 → 1272 (390), 1223 → 1319 (360), 1143 → 1239 (tablet), 1255 → 1351
   (computer). The journey's order check is flipped the right way and is not loose: it compares the waitlist's top
   with the block's bottom.
2. **`/#join` still reaches the waitlist: met.** In by the address, by the home page's own "Put your name on the
   waitlist", from `/examples/open-a-window/`, from `/waitlist/link-expired/` ("Add my email again") and from
   `/waitlist/try-again/` ("Try again"): each ends on `/#join` with "Be first in line." at the top of the screen (on
   the tablet the page is too short to scroll that far, so it sits 161px down, in view). One Tab from there lands
   on the email field, ring solid, at all four sizes.
3. **Keyboard reaches everything, with a ring: met.** Tab from the top: the wordmark, both example names, the running
   example, "Play full screen", "See its files", "Put your name on the waitlist", the email, the choices (one stop),
   "Add me to the list", "How we keep your email", "Privacy", "Font licences". Every stop of the site's own has a solid
   ring; the running example's ring is its own page's, as before. 13 to 15 stops, inside the home journey's 16.
4. **One line between the two: met.** Measured: `#examples` keeps its 1px bottom line; `#join` has border-top 0 and
   padding-top 0 and keeps its 96px margin. `.examples + .join` matches only the home page (the only page with
   both), so the waitlist would get its line back if the block were ever taken away.
5. **CI: the draft's quick run is green** on 5f268b0, read at 13:35 UTC: `quick check`, `quick build`,
   `quick journeys`, `quick gate`, `rules`, `plan`, `preview`, `commit-authors` success. The full run (Firefox and
   WebKit included) starts when the pull request is marked ready; the merge waits for it.

## Reaches and links

- `#join` is linked from `src/examples/block.ts` (every page with the block), `waitlist/link-expired/index.html` and
  `waitlist/try-again/index.html`. The body's Reaches names the block's link but not the two waitlist pages. Nothing
  in them changed and both were walked live (criterion 2), so this is a nit, not a caller left out of a changed
  symbol: no exported symbol changed.
- Every link and the frame on the home page answers 200: `/`, both example pages, the running example, its files
  on GitHub, `/#join`, `/privacy/`, `/licences.txt`.
- No console error or uncaught error at any size. Nothing wider than the screen (scrollWidth equals the width at
  all four).

## The changed tests (named in the body, read first)

- `examples.journey.ts`: the order check flipped. Fair.
- `waitlist.journey.ts`: the keyboard join now starts at `/#join` and Tabs once, instead of two Tabs from the top.
  Fair, and nothing is lost: the home journey still Tabs from the top through every stop to the last link, and this
  one now also proves the address hands the keyboard to the form.

## Findings

None Important.

**N1. Nit.** UNIT: `src/styles.css`, `.examples + .join`. REQUIREMENT: polish (`visual-check` step 1). REASON: a
person who lands on `/#join` now sees "Be first in line." pressed against the very top of the screen, where before
there was a line and 48px of air above it. EVIDENCE: `titleTop` 0 at 390, 360 and 1440 in `log.json`;
`small-phone-4-by-address-0.5s.png`, `computer-4-by-address-0.5s.png`. Nothing is cut off, so it does not block.
EXPECTED: some air above the heading when arriving by the link. FIX: `scroll-margin-top: 48px` on `.join`, in
`src/styles.css` only.

**N2. Nit.** UNIT: `tests/journeys/examples.journey.ts` line 1 and `tests/journeys/home.journey.ts` line 52.
REASON: two comments still tell the old order ("under the waitlist, a list of examples"; "Then the waitlist's
field", which now comes after the examples' stops). FIX: reword both comments; those two files only.

**N3. Nit.** The body's Reaches leaves out the two waitlist pages that link to `/#join` (above). FIX: one line in
the body.

**P1. Pre-existing.** `docs/superpowers/features.md` (the feature map `review` reads) is not on the Site's `main`,
so the journeys were taken from `tests/journeys/` instead. For the queue.

## Not tested

Firefox and WebKit were not run here (only Chromium is in this container): assumed to pass, not tested; the full CI
run covers them. Nothing was posted to the waitlist form on the preview.
