# Queue

The work list, in roadmap order. The coordinator reads it on every wake and starts the next item whose wait is met whenever a writer place is free. One line per item: what it is, its lane, what it waits on, and where it stands (waiting, building, in review, merged).

| Item | Lane | Waits on | Status |
|---|---|---|---|
| Kit v8 setup: rules, hooks, CI gate, previews | 2 | nothing | merged |
| Open flakes down to the cap (three in `flaky/`) | 1 | a writer place (3 writers at most; the current slice goes first) | merged (#147) |
| Deploy `main` again after each merge (D1 migrations, mailer, site, live check), with one-command rollback and an uptime check. The examples block and `/examples/<name>/` pages stay off the live site until the core batch is done (back-on-track spec, "Going live in batches"): the deploy leaves them out until then | 3 | a writer place (3 writers at most; the current slice goes first) | waiting |
| Examples block and `/examples/<name>/` pages from the owner's mockup (back-on-track steps 1 and 2: page-around-the-game, open-a-window); each later step adds its row | 2 | Examples #55 (step 1's example on the examples Worker) | building |
