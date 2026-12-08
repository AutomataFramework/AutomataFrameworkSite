# `waitlist.journey.ts` "join with the keyboard alone", Tab pressed before the page lands on #join

Cause: race condition. The journey opens `/#join` and presses Tab at once. Chromium moves the keyboard's starting
place to `#join` on a frame it draws after the page has loaded, so a Tab that comes before that frame starts from
nowhere: nothing gets focus, the page stays scrolled to the waitlist, and the email field never gets focus.

- Seen: 2026-12-08, main push run 48160723890 (`c9b48c9`, after PR #167), chromium, tablet, `journeys` job:
  `expect(getByLabel('Your email')).toBeFocused()` got "inactive" at `waitlist.journey.ts:172`. The trace shows the
  Tab 23 ms after the page's load, and the page scrolled to 1201 px both before and after it.
- Both results: merge queue run 48160046715 on the same commit passed it, and so did 124 other journeys in the
  failing run.
- Shown in a cloud session: Tab pressed right after the page starts (`waitUntil: 'commit'`) left the body focused at
  1201 px in 16 of 25 tries, the same state as the failure. With two drawn frames waited for first, the email field
  had focus in 200 of 200 tries (commit and domcontentloaded, CPU at normal speed and 6 times slower).
- Fix: wait for two drawn frames (`requestAnimationFrame` twice) after opening `/#join`, before the first Tab.

Closed: 2026-12-08, by PR #168 (the two-frame wait before the first Tab).
