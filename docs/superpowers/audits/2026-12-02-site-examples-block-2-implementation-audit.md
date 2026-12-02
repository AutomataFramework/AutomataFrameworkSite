Current task: recheck of the fixes to Site pull request #155, fix diff 8508ab0..4ca4710 only.
Last commit: 4ca4710 examined; this file is the only thing this review commits.
Next step: the builder merges on green CI (the journeys were still running when this was written).
Open decisions: none.

# Site #155, examples block and example pages: implementation audit, cycle 2

**4ca4710 PASS**

Rechecked 2026-12-02, about 12:09 to 12:14 UTC, by the cycle 1 reviewer (Fable 5.2, medium). Read: the two fix
commits (ec1aa31, 4ca4710; 6 files), the updated pull request body, and the live preview once its `/version.txt`
said 4ca4710, in Chromium at 390×844, 820×1180 and 1440×900, shots 0.5 s and 3.5 s apart (project files,
`audits/site-examples-155-screens/recheck-4ca4710/`).

## I1, the example blocked on the preview's home page: fixed (ec1aa31)

- The change: one policy in `public/_headers` under `/*`, with `frame-src` naming the examples Worker, and the same
  in `src/waitlist/headers.ts`; the `!` override rules are gone. `hosting.journey.ts` now fails by itself when a page
  sends the policy twice or not at all (it reads `headersArray()` and expects exactly one).
- Live, at 4ca4710: `/`, both example pages, `/no-such-page`, `/privacy/`, `/licences.txt` and `/waitlist/thanks/`
  each send one `Content-Security-Policy`, `frame-src https://automata-examples-preview.ruken-beta.workers.dev`.
  The home page's frame runs "The page around the game" at all three sizes and the page logs no error.
- Criterion 5 changed with it, and the body says so and why: every page may now frame the examples Worker, where
  before only `/` and `/examples/*` could. Judged fair: no other page has a frame, no page runs scripts that could add
  one, `frame-ancestors 'none'` is unchanged, and it is the one form that both hosts serve the same way.
- Not added: a check in CI against the deployed preview. It would edit `preview.yml` (lane 3). Nit N3 below.

## I2, the picked example out of sight on a phone: fixed (4ca4710)

- The change: at ≤700 px the group label inside the row is hidden (it still shows right above the frame) and the
  picked row and its group come first with `order: -1`. New small-phone check `rowShowsPickedAndMore` in
  `examples.journey.ts`; the commit records it failing without the CSS.
- Live at 390 wide: on `/examples/open-a-window/` the picked "Open a window ▶" spans x=24 to 193 and "The page around
  the game" starts at x=201, inside the row (right edge 366). On the home page and `/examples/page-around-the-game/`
  the picked name spans 24 to 282 and "Open a window" starts at x=290. No sideways page scroll (390). Tablet and
  computer are unchanged: label shown, list left of the frame.
- The two test edits that loosen an old line (the group label and its contrast are no longer expected in the row at
  ≤700 px) follow from the label being hidden there on purpose; wide sizes still check both.

## Nits (not blocking)

- N1 and N2 from cycle 1 stand (the 340×190 frame on a phone; `/examples/` answers the 404 page).
- N3: nothing in CI reads the headers from the deployed preview, which is where I1 showed. A follow-up row would
  close it.
- N4: on a phone, on an example page other than the first, the picked name is first on screen but second in Tab
  order (`order` moves the look, not the order of the page). Both names keep their ring.
- N5: on the phone home page the second name starts at x=290 and the fade begins near x=315, so only a faint "Open a"
  hints at more. Enough to pass; it gets easier to read as the list grows.

## CI

On 4ca4710 at 12:13 UTC: `quick check`, `quick build`, `rules`, `plan`, `commit-authors`, `preview` success;
`quick journeys` still running. The PASS is the review; the merge still waits for green.
