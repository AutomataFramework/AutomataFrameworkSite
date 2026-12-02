# `waitlist.journey.ts` one-click unsubscribe, row read before the post lands

Cause: race condition. The test clicked "Yes, add me" and read the waitlist row at once, without waiting for the
joined page, so the read could run before the post was written. The other join journeys wait for
`/waitlist/joined/` first and never failed this way.

- Seen: 2026-12-02, merge queue run 46808736660 (`fdda36f`, PR #154), webkit, `journeys` job:
  `expect(rowOf(address)?.status).toBe('joined')` got `waiting`. 101 other journeys passed.
- Both results: chromium and firefox passed the same test in that run; webkit failed it.
- Fix: wait for `/waitlist/joined/` after the click, as the other join journeys do (PR #154).

Closed: 2026-12-02, by PR #154 (the wait before the read).
