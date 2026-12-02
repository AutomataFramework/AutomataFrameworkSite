Current task: independent review of Site pull request #155 at 8508ab0 (examples block and `/examples/<name>/` pages).
Last commit: 8508ab0 examined; this file is the only thing this review commits.
Next step: the builder fixes I1 and I2; this reviewer rechecks only the fix diff.
Open decisions: none for the owner. N1 (the example in a 190 px tall frame on a phone) is noted for the slice-end look.

# Site #155, examples block and example pages: implementation audit, cycle 1

**8508ab0 FAIL: 2 important**

Reviewed 2026-12-02, about 12:00 to 12:10 UTC. Reviewer: Fable 5.2, medium. Lane 2.

## What was read and run

- From `main` (a1f98fb): `REVIEW.md`, the `review` and `visual-check` skills. There is no `docs/superpowers/features.md`
  on the Site's `main`, so the journeys were taken from the pull request's acceptance criteria.
- The pull request body (criteria, `## Reaches`, tests changed on purpose) and the whole diff `a1f98fb...8508ab0`
  (17 files, +670 −14).
- The brief: Framework spec `2026-12-02-back-on-track-design.md`, "The website", and the owner's mockup (Claude Design
  canvas "Automata website mockup", artboard `Main.dc.html`), read as source.
- The Site is not in Graphify. Callers were checked by reading: `src/examples/block.ts` and `list.ts` are imported
  only by `vite.config.ts` and the tests, as `## Reaches` says.
- CI on 8508ab0, read at 12:04 UTC: `quick check`, `quick build`, `quick journeys`, `quick gate`, `rules`,
  `commit-authors`, `plan`, `preview` all success.
- Examples #55: merged 2026-12-02 12:02:41 UTC. `…/page-around-the-game/` on the examples Worker answered 404 at
  12:01 and 200 at 12:05, so that frame was judged after the merge.
- The live preview (`/version.txt` = 8508ab0…) in Chromium at 390×844, 820×1180 and 1440×900: the home page and both
  example pages, shot at 0.5 s and 3.5 s, then whole-page; every link followed; a keyboard-only walk; the framed
  examples played. Scripts' numbers are in `log.json` beside the pictures in the project files,
  `audits/site-examples-155-screens/`. WebKit and Firefox were not run here (CI's journeys cover them).

## Findings

### I1. On the preview's home page the example is blocked, so the frame is blank

- UNIT: `public/_headers` (the `/` rule), as served by the preview Worker.
- TAG: Important.
- REQUIREMENT: criterion 6 ("the preview link shows the block with both examples running"), criterion 1 ("the page
  logs no error (the safety header blocks nothing)"), and the owner's playable-preview rule.
- REASON: the preview Worker sends `/` with two `Content-Security-Policy` headers, the new one and the old
  `frame-src 'none'`. A browser obeys both, so the frame is refused. `/examples/*` gets one header and works.
- EVIDENCE: `curl -D - https://pr-155-automata-site-preview.ruken-beta.workers.dev/` shows both headers, the
  examples one first, then `frame-src 'none'`. In Chromium at all three sizes the home page logs "Framing
  'https://automata-examples-preview.ruken-beta.workers.dev/' violates … "frame-src 'none'". The request has been
  blocked." Pictures: `small-phone-home-3-whole.png`, `computer-home-2-3.5s.png` (white frame; still white after #55
  merged, since it is the header, not the 404). `hosting.journey.ts` passes because it runs against
  `wrangler pages dev`, where the `! Content-Security-Policy` line under `/` does detach; on the Worker's static
  assets it does not for the exact-path rule.
- EXPECTED: `/` on the preview link is sent with exactly one `Content-Security-Policy`, the examples one, and the
  home page's frame shows the example with no console error.
- FIX: make the `/` rule hold on both hosts (Pages for live, the Worker for previews), and add a check that fails by
  itself against what the preview serves (for instance: after the preview deploy, one request to `/` must return a
  single CSP header naming the examples address). Files: `public/_headers`, `scripts/preview.ts` and its test,
  `.github/workflows/preview.yml` only if the check has to live there (that file is lane 3), `tests/journeys/
  hosting.journey.ts`.

### I2. On a phone the picked example is out of sight in the row, and the second example cannot be seen at all

- UNIT: `src/styles.css`, the `@media (max-width: 700px)` rules for `.examples nav`.
- TAG: Important.
- REQUIREMENT: criterion 2 (an example's page "opens … with it picked"), `REVIEW.md` drunk-grandma rule (nothing
  needs explaining), `visual-check` step 1 at the smallest size.
- REASON: at 390 wide the row shows the label "START HERE" and "The page around the game", and nothing else. On
  `/examples/open-a-window/` the picked row "Open a window ▶" starts at x=370, past the row's visible right edge
  (366), so the page shows another example's name unmarked and its own nowhere in the list. On the home page "Open a
  window" starts at x=391, fully off screen; the only hint is the fade, which also eats the "e" of "game".
- EVIDENCE: `log.json`, small-phone rows: nav `clientWidth` 342, `scrollWidth` 515; links at x=125 (w=237) and x=370
  (w=169) on the open-a-window page, x=125 (w=258) and x=391 on the home page. Pictures:
  `small-phone-open-a-window-2-3.5s.png`, `small-phone-home-3-whole.png`.
- EXPECTED: at 390 wide, on every page, the picked name is fully inside the row when the page opens, and at least
  the start of the next name shows, so a person can tell there is more to swipe to.
- FIX: CSS only, no scripts. For example: at ≤700 px hide the group label inside the row (it is repeated right under
  it, above the frame), and put the picked row first in its group with `order`. Add to `examples.journey.ts`, small
  phone: the `aria-current` row's box is inside the nav's box on each example page, and a second row's left edge is
  inside it too. Files: `src/styles.css`, `src/examples/block.ts` if the markup needs a hook,
  `tests/journeys/examples.journey.ts`.

### N1. On a phone the example plays in a 340×190 frame, and its first screen hides its main button (Nit)

- UNIT: the 16 by 9 frame at 390 wide, with "The page around the game" in it.
- EVIDENCE: inside the frame the language picker shows "English" and half of "Español"; "Go on" is at y=221..281 in
  a 190 px tall frame and is reached only by scrolling the example's own panel (it does scroll: after a wheel "Go on"
  is at y=109..168, and New game then plays, the seconds count 0 to 3 and the dot moves between the 0.5 s and 3.5 s
  shots). Pictures: `small-phone-around-2-3.5s.png`, `-7-scrolled.png`, `-8-menu.png`, `-9-play-0.5s.png`,
  `-10-play-3.5s.png`. On the tablet (522×293) "Go on" just fits; on the computer everything fits.
- WHY A NIT: the frame is 16 by 9 as the mockup and criterion 1 ask, it works, and "Play full screen" is right below.
  Worth the owner's eye at the slice-end look: a taller frame on phones, or the example's panel fitting a short
  window (Examples/Framework side).

### N2. Smaller notes (Nit)

- `/examples/` answers the 404 page. Fine today; when there are more examples a person who trims the address lands
  on "This page does not exist".
- The "page around the game" share picture was shot before #55 was on `main`; it matches what the live example shows
  at its menu (two dots in view). No change asked.
- Not checked by a test: the contrast of "Running. Try it." and of the two buttons. Measured here instead: 7.44,
  7.44 and 11.54 to 1.

## What passed

- Criterion 1, measured at the three sizes (home page; numbers in `log.json`): the block starts below the waitlist
  (block y 1537/1380/1411 against the waitlist's bottom 1441/1283/1314); group "Start here"; both names link to
  their pages; the first is marked; frame `src`, name, line, address and both buttons' addresses are right; wide,
  the list is left of the frame (list right edge 244/484, frame x 273/513); narrow, the names are one row above it;
  frame ratio 1.78 to 1.79; rows 44 px, buttons 52 px; every word in the block 6.38 to 1 or better; no sideways
  scroll (`scrollWidth` = the viewport at every size). The "no error" part fails on the preview: I1.
- Criterion 2: picking "Open a window" opens `/examples/open-a-window/`, title "Open a window: an Automata
  example", `og:title`, `og:image` and `og:url` right, one h1, and the waitlist link lands on `/#join`. The phone
  row is I2.
- Criterion 3: both pages 200; both pictures 200 `image/png`, 1200×630, and they show the examples.
- Criterion 4: Tab order on an example page is wordmark, both rows, into the running example (its own buttons take
  focus), out again to "Play full screen", "See its files", the waitlist link and the footer; a solid 3 px ring at
  each stop; no trap. On the phone the row scrolls the focused name into view.
- Criterion 5 on the preview: `/examples/*` one CSP with only the examples address; `/privacy/` and the 404 page
  keep `frame-src 'none'`. `/` is I1.
- Links, live: "Play full screen" 200 for both (page-around-the-game since #55); "See its files" 200 for both
  folders on GitHub.
- Both examples run in the frame on their own pages at all three sizes, looked at 0.5 s and 3.5 s apart: Open a
  window's balls move and its seconds count; The page around the game goes language, menu, New game, play. The
  "This device has no graphics card" note in the pictures is the example's own, from this container having none.
- Against the mockup: the block's parts, copy, order, sizes, the 700 px switch and the no-scripts note are followed.
  The pull request names its two differences from the build notes (examples framed from the Worker; preview only
  until the core batch).
- Standing rules: no scripts added; plain words; one filled button per block; no private game name; the commit is
  authored by McThayDT with a `Checked:` line; the body ends "Requested by **McThayDT**"; no live-state file left
  in the diff. Tests changed on purpose are named in the body and read: the stand-in for the frame and the wider
  keyboard walk are fair; none weakens an old check.
