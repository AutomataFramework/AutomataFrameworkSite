Current task: review of Site pull request #159 (waitlist follow-ups and the feature map), 4c2b30c, lane 2.
Last commit: 4c2b30c examined; this file is the only thing this review commits.
Next step: the builder marks it ready and queues the merge once the full run is green.
Open decisions: none.

# Site #159, waitlist follow-ups and the feature map: implementation audit, cycle 1

**4c2b30c PASS**

Reviewed 2026-12-02, about 13:45 to 13:48 UTC (Fable 5.2, medium), by the reviewer of #158, whose nits this pull
request answers; it built none of this. The Site is not in Graphify, so reach was checked by a search of the tree.
`REVIEW.md` was read from `main` (95f6db9).

## What was checked

- The diff, `main...4c2b30c`: 5 files. One commit, authored by McThayDT, with a `Checked:` line.
- The live preview, https://pr-159-automata-site-preview.ruken-beta.workers.dev; its `/version.txt` says 4c2b30c.
  Chromium at small phone 390×844, small phone 360×740, tablet 820×1180 and computer 1440×900. Shots at 0.5 s and
  3.5 s and every number are in the project files under `audits/waitlist-follow-ups-screens/` (`log.json`).

## The criteria

1. **Room above the heading: met.** `#join` computes `scroll-margin-top: 48px`. Landing on `/#join` by the address,
   by the home page's link, from `/examples/open-a-window/`, from `/waitlist/link-expired/` and from
   `/waitlist/try-again/`, "Be first in line." sits 47.8 to 47.9px below the top at 390, 360 and 1440 (it was 0 on
   #158), the same at 0.5 s and 3.5 s. On the tablet the page is too short to scroll that far and the heading sits
   161 to 187px down, in view. One Tab from there is still the email field, ring solid. The order is unchanged
   (h1, p, examples, waitlist), nothing is wider than the screen, and there were no console errors.
   The journey's new check (in view, and at least 32px down) is fair: it fails on the old page by the builder's own
   first run, and 32 leaves room for rounding without letting a flush heading through.
2. **The feature map: met.** `docs/superpowers/features.md` has 21 rows. Counted against `tests/journeys/` by
   hand: home 3, examples 4, waitlist 9, not found 1, hosting 3, live 1, which is every `test(` and `posting(` there,
   so no journey is left off. `tests/docs/feature-map.test.ts` ran here at 4c2b30c: 2 passed. Its first test proves
   the checker names a row with no test, a missing file and a missing title, so it can fail by itself.
3. **CI:** on 4c2b30c at 13:46 UTC, `quick check`, `quick build`, `rules`, `plan`, `preview`, `commit-authors`
   success; `quick journeys` still running. The full run starts when the pull request is marked ready; the merge
   waits for it.

## The #158 nits

- N1 (air above the heading): done, criterion 1.
- N2 (two stale comments): both reworded, comments only.
- N3 (#158's Reaches): a body edit on #158, not part of this diff; not rechecked here.
- P1 (no feature map): done, criterion 2.

## Reaches

`.join` is on the home page only, and the three sources of `/#join` links are named and were all walked. No
exported symbol changed. The new test runs in `pnpm test:node`.

## Findings

None Important.

**N1. Nit.** UNIT: `tests/docs/feature-map.test.ts`. REASON: it checks the map against the tests, not the tests
against the map, so a new journey test with no row passes; and a title is matched anywhere in the file, so one that
only survives in a comment would pass. EVIDENCE: `mapProblems` walks rows only and uses `source.includes(title)`.
EXPECTED: a journey test missing from the map fails. FIX: list the `test(`/`posting(` titles of
`tests/journeys/*.journey.ts` and fail on one with no row; that file only. Today the map is complete (counted
above), so nothing is hidden.

## Not tested

Firefox and WebKit were not run here (only Chromium is in this container): assumed to pass, not tested; the full CI
run covers them. Nothing was posted to the waitlist form on the preview.
