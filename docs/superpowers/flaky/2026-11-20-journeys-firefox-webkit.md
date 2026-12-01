# `play.journey.ts` and `motion.journey.ts` on Firefox and WebKit

Cause: none of the four proven. Network dependency was the lead (a font download and a local workerd connection),
never confirmed. Both tests, and the play and motion features they drove, were deleted in `b6954ec` (2026-11-27,
"Reset the site to one coming-soon page"), so neither can run or flake again.

- Seen: 2026-11-20 and 2026-11-21, once each, passed on re-run (no longer allowed).
- What: Firefox font download aborted; WebKit page load timed out after the local workerd dropped a connection.
- Checked 2026-12-01: neither file is on `main` at `f8c2325`. 151 Actions runs since the reset (2026-11-27 on) show one
  failure, run 45936711505, which was a steady 3-of-3 privacy page miss, not a flake, and no workerd or font error.
- Gap: the journeys still run Firefox and WebKit against local workerd (`wrangler pages dev`). If a dropped workerd
  connection shows again, it gets a new record.

Closed: 2026-12-01, test deleted in `b6954ec`.
