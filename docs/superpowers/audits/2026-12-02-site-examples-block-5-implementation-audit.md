Current task: recheck of the tests-only fix to Site pull request #155, 0e35521 only.
Last commit: 0e35521 examined; this file is the only thing this review commits.
Next step: the builder marks it ready; the full run's `journeys` in Firefox is the only check of this fix and the
merge waits for it. If Firefox fails this journey again, that is the third try: reassess, do not add a fourth patch.
Open decisions: none.

# Site #155, examples block and example pages: implementation audit, cycle 5

**0e35521 PASS**

Rechecked 2026-12-02, about 12:37 to 12:42 UTC, by the same reviewer (Fable 5.2, medium).

## Why there is a cycle 5

The full run on da34ad0 (d304171 plus an audit file) failed 1 of 135 journeys, read from job 143463759569's log:
Firefox, computer, "join, confirm from the email, and leave again", with two console errors "downloadable font:
download failed … status=2152398850" for the Onest latin and Fraunces files. On e782de1 the same journey had failed
at small phone and tablet on other files. So the cycle 4 wait for `document.fonts.ready` on one page did not hold:
the journey leaves several pages quickly and Firefox logs whichever font it cut off. (`quick gate` on da34ad0 shows
failure only because its jobs were cancelled when the full run took over.)

## The fix (tests and a flaky record; no product file)

- `tests/journeys/page.ts`: `watchForTrouble` skips a console error only when it holds both "downloadable font:
  download failed" and "status=2152398850" (NS_BINDING_ABORTED, a request the browser itself cancelled).
- `tests/journeys/waitlist.journey.ts`: the cycle 4 `fonts.ready` wait is removed.
- `docs/superpowers/flaky/2026-12-02-waitlist-firefox-fonts-cut-off.md`: cause, both runs, the first try, the fix.

Judged fair. The skip is as narrow as it can be: a font that is missing answers with another status, and one the
safety header blocks is reported as a policy violation, so both still fail every journey. Chromium and WebKit never
print this message, so nothing changes there. It is a fix of the cause (a harmless message counted as trouble), not
a retry. No product file changed since d304171, so nothing was looked at again on the preview.

## One thing put right before this verdict

At first the pull request body did not name the new skip under "Tests changed on purpose" and still described the
removed wait. The review rule wants a changed test named in the body with why, and this one loosens a check every
journey shares. The builder edited the body (no new commit); read back at 12:41 UTC, it names the skip, its reason,
both runs and the flaky file, and its last own line is still "Requested by **McThayDT**" (the footer under it is
added by the cloud proxy, an accepted nit).

Nits N1 to N6 stand; the body now lists them as follow-ups.

## CI

On 0e35521 at 12:41 UTC (draft, so the quick run): `quick check`, `quick build`, `rules`, `plan`, `preview`
success; `quick journeys` running. The full run starts when the pull request is marked ready.
