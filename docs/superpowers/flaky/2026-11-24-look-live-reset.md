# `look.journey.ts` live job, connection reset

Cause: network dependency (the live job loads the real site over the internet; `net::ERR_CONNECTION_RESET` came from
the network, not the page). The test was deleted in `b6954ec` (2026-11-27, "Reset the site to one coming-soon page").

- Seen: 2026-11-24, tablet-1180x820, live job.
- What: `net::ERR_CONNECTION_RESET` loading the live site.
- Checked 2026-12-01: `look.journey.ts` is not on `main` at `f8c2325`, and no live run since the reset shows a
  connection reset.
- Gap: the live job still loads the live site, so a reset can still happen there. If one shows, it gets a new record.

Closed: 2026-12-01, test deleted in `b6954ec`.
