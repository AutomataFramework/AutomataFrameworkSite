Current task: recheck of the Firefox fix to Site pull request #155, d304171 only.
Last commit: d304171 examined; this file is the only thing this review commits.
Next step: the builder merges when the full run's `journeys` is green on the head (it is the only check of the fix
in Firefox; it was still running when this was written).
Open decisions: none.

# Site #155, examples block and example pages: implementation audit, cycle 4

**d304171 PASS**

Rechecked 2026-12-02, about 12:29 to 12:36 UTC, by the same reviewer (Fable 5.2, medium).

## Why there is a cycle 4

Marking the pull request ready started the full run, with Firefox and WebKit. On e782de1 its `journeys` job failed
3 of 135, all Firefox (job 143454604757, read from its log): the home keyboard walk on the small phone (`Expected:
"solid"`, `Received: "auto"`), and "join, confirm from the email, and leave again" on small phone and tablet (two
"downloadable font: download failed … status=2152398850" console errors, for the Fraunces file and the new Onest
symbols file). That matches the builder's account.

## The fix (2 files outside the audit files)

- `src/examples/block.ts`: `tabindex="-1"` on the names' `nav`. Firefox makes a scrolling box a Tab stop of its own;
  this keeps it out of the Tab order and leaves the links in it.
- `tests/journeys/waitlist.journey.ts`: one wait for `document.fonts.ready` on the home page before the journey goes
  to the leave link. Named in the commit as a test changed on purpose. Judged fair: the errors came from leaving the
  page while Firefox was still fetching fonts (status 2152398850 is a cancelled request), not from a file the site
  fails to serve; the wait hides no check, and `watchForTrouble` still fails the journey on any real font error.

## Checked live, at d304171 (`/version.txt`), Chromium, three sizes

- The `nav` carries `tabindex="-1"` and is never a Tab stop. Tab still reaches both names on the home page and on
  `/examples/open-a-window/`, each with a solid ring, and every other stop keeps its ring. No console error.
- A click on the row's empty space draws no ring around the row (its outline stays `none`; the site only rings on
  keyboard focus).
- Not run here: Firefox and WebKit, which this container does not have. CI's full `journeys` on the head is that
  check, and the merge waits for it.

## Nit N6, found on the way (not from this fix)

- On a phone-wide window with a keyboard, Tab to the second name leaves it where it was: "Open a window" keeps x=269
  to 410 with the row ending at 366 and `scrollLeft` 0, so its ring and name are cut by the fade
  (`recheck-d304171/small-phone-home-keys-second-name.png`). It is the same with the `tabindex` taken off, so it comes
  from the tighter row of cycles 2 and 3, not from d304171: Chromium does not scroll a row for a name that already
  partly shows. In cycle 1 the name was fully hidden and did scroll. The link still works with Enter and three sides of
  its ring show, so it does not block. The new comment in `block.ts` ("which scrolls into view") is not true in
  Chromium and should be corrected when the file is next touched.

Nits N1 to N5 stand.

## CI

On d304171 at 12:35 UTC: `check`, `build`, `rules`, `plan`, `commit-authors`, `preview` success; `journeys` (all
three engines) still running.
