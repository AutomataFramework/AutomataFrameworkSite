# `waitlist.journey.ts` "join, confirm from the email, and leave again", Firefox logs cut-off fonts

Cause: race condition. The journey leaves pages quickly (a click that posts, or `page.goto`). When a font is still
downloading at that moment, Firefox logs "downloadable font: download failed ... status=2152398850"
(NS_BINDING_ABORTED) as a console error, and `watchForTrouble` counted it. Which page and which font depends on
timing, so the failure moved between sizes and runs.

- Seen: 2026-12-02, PR #155 full runs. At `e782de1`, Firefox failed small phone and tablet (Fraunces and the Onest
  symbols subset). At `da34ad0`, Firefox failed computer (Onest latin and Fraunces). The other 124 journeys passed.
- Both results: Firefox passed the same journey at the other sizes in each run, and main's runs at `a1f98fb` passed.
- First try, `d304171`: wait for `document.fonts.ready` on the home page before leaving it. That covered one page
  only, and the next run failed on another.
- Fix: `watchForTrouble` (`tests/journeys/page.ts`) skips only that aborted-download message. A font that is missing,
  or that the safety header blocks, fails with another status and is still caught. The `fonts.ready` wait is removed.

Closed: 2026-12-02, by PR #155 (the aborted-download skip in `watchForTrouble`).
