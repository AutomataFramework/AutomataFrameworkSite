# Queue

The work list, in roadmap order. The coordinator reads it on every wake and starts the next item whose wait is met whenever a writer place is free. One line per item: what it is, its lane, what it waits on, and where it stands (waiting, building, in review, merged).

| Item | Lane | Waits on | Status |
|---|---|---|---|
| Kit v8 setup: rules, hooks, CI gate, previews | 2 | nothing | merged |
| Open flakes down to the cap (three in `flaky/`) | 1 | a writer place (3 writers at most; the current slice goes first) | merged (#147) |
| Deploy `main` again after each merge (D1 migrations, mailer, site, live check), with one-command rollback and an uptime check. The examples block and `/examples/<name>/` pages stay off the live site until the core batch is done (back-on-track spec, "Going live in batches"): the deploy leaves them out until then | 3 | a writer place (3 writers at most; the current slice goes first) | waiting |
| Examples block and `/examples/<name>/` pages from the owner's mockup (back-on-track steps 1 and 2: page-around-the-game, open-a-window); each later step adds its row | 2 | Examples #55 (step 1's example on the examples Worker) | merged as #155 (2a5f545, audits cycles 1 to 5, last 0e35521 PASS); follow-ups: a CI check of the deployed preview's headers, Tab to a name past the phone row's edge does not scroll it into view (and the `block.ts` comment says it does), the picked name is first on screen but not in Tab order, `/examples/` answers 404 |
| Feature map check, both ways: `tests/docs/feature-map.test.ts` also fails when a journey test has no row, and matches a row's title as a test's own title, not anywhere in its file (nit from the #159 review, audit 604f0b5) | 1 | step 6's Site row | folded into step 6's Site row (owner card 2026-12-08 20:53 UTC); built with it, not before |
| Small phone: the examples frame is 325 x 182 px, so after "Tap to try" the menu's "New game" sits below the frame's edge until the card scrolls, and the example's top bar leaves a 49 px strip. Make the frame tall enough on a phone (or send the phone to the example's own page). Found in the Site #161 review (audit 661ed3b), pre-existing | 2 | step 10 (before the core examples go live) | folded into step 10 (owner card 2026-12-08 20:53 UTC); built before the core batch goes live, not before step 10 |
