Current task: recheck of one more fix to Site pull request #155, c66a133 only (head f20d858).
Last commit: f20d858 examined; this file is the only thing this review commits.
Next step: the builder merges on green CI (`quick journeys` was still running when this was written).
Open decisions: none.

# Site #155, examples block and example pages: implementation audit, cycle 3

**f20d858 PASS**

Rechecked 2026-12-02, about 12:12 to 12:17 UTC, by the same reviewer (Fable 5.2, medium).

- Why: on 4ca4710 CI's `quick journeys` failed at the pull request's own new small-phone check: CI's Chromium put
  "Open a window" at 292 px on the home page, past the 290.7 px the check allows (this reviewer's container measured
  290, which is how cycle 2 passed it; see nit N5 there).
- The diff 4ca4710..f20d858 outside the audit files is `src/styles.css` only, 4 lines in the ≤700 px rules: the
  group's gap goes from 8 px to 0 and the row names from 17 px to 16 px. The check itself is unchanged, so nothing
  was loosened to get green. The two other commits (4949e90, f20d858) are this review's audit files, cherry-picked.
- Live, once `/version.txt` said f20d858, at 390 wide: on the home page and `/examples/page-around-the-game/` the
  picked name spans x=24 to 269 and "Open a window" starts at x=269, 21 px inside the limit. On
  `/examples/open-a-window/` the picked name spans 24 to 185 and the next starts at 185. Rows are still 44 px tall;
  the names sit 24 px apart by their own padding; no sideways page scroll (390). The picture shows "Open a wi" in the
  fade, a clearer hint than before. Tablet and computer measure exactly as in cycle 2.
- Headers and frames unchanged: one `Content-Security-Policy` on every page checked, both examples run in the frame
  at all three sizes, no console error.
- Pictures: project files, `audits/site-examples-155-screens/recheck-f20d858/`.

Nits N1 to N4 stand. N5 is eased by this fix.

CI on f20d858 at 12:16 UTC: `quick check`, `quick build`, `rules`, `plan`, `commit-authors`, `preview` success;
`quick journeys` still running. The PASS is the review; the merge still waits for green.
