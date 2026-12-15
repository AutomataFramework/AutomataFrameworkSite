6e51735 PASS

- Current task: review of unit S, Site #175 (the merge gate reads verdicts from audit files), at 6e51735.
- Last commit: 6e51735 (the commit read; this file is the only thing this reviewer commits), 2026-12-15 20:16 UTC.
- Next step: the builder cherry-picks this commit, waits for the checks on the new head, marks ready and queues the merge.
- Open decisions: none.

# Verdicts from audit files, unit S: implementation audit 1

Reviewer: Fable 5.2, medium, fresh. Read: `REVIEW.md` from `main` (2347fb9), the body of #175, the whole diff
`origin/main...6e51735` (10 files, 445 added, 22 removed; code commit 5fdd025, notes commit 6e51735), Framework's port
`c5a9657..5bdd393` (#210) beside it, and Framework's audit of that port. 0 Important, 1 Nit, 0 Pre-existing.

## The port against Framework 5bdd393

Compared by git blob hash and by diff, in clones of both repos.

| File | Result |
|---|---|
| `.claude/hooks/rules.mjs` | Same blob as Framework 5bdd393 (`3a849eb`); on `main` it was the same blob as Framework c5a9657 (`2cdc094`) |
| `.claude/hooks/rules.test.ts` | Same blob (`c69a59e`); before, `dd934cb` in both |
| `.claude/hooks/kit-match.mjs` | Same blob (`aa489f4`); before, `596b306` in both |
| `.claude/hooks/kit-match.test.ts` | Same blob (`0053512`); before, `8ea78a4` in both |
| `.claude/hooks/rules.json` | The same one hunk (`prFlow.verdictPaths`, two paths). Site's own `flakyCap.featurePaths` is untouched |
| `review`, `release`, `staged-path` skills | The same five changed lines, letter for letter. No other line of the Site's skills moved |
| `.claude/kit/differences.json` | The same three hunks: the old `newestVerdict` lines leave the P1 `rules.mjs` entry, the P1 `release` line is updated, and the six new entries are Framework's, with `extraKeys: ["prFlow.verdictPaths"]`. Site's other entries are untouched |
| `docs/superpowers/owner-rules.md` | The 11:28 and 11:46 UTC lines, at the end, in time order (after 2026-12-09 14:23 UTC) |
| Kit pin (`.claude/kit/source.json`, the `.kit` files) | Untouched, the same blobs as Framework's (P6) |

Framework's #210 also changed `history.md`, `queue.md`, a flaky file and its own audit; none belongs in this port. The
Site's `history.md` has no "Posting a reviewer's pass line" entry, as the body says.

## What ran

In a cloud container, on a plain export of 6e51735 (`git archive`), and once in a scratch worktree of it.

- `bun test ./.claude/hooks/` on the untouched commit: 131 pass, 0 fail, 747 checks (rules, kit-match, rules-length,
  permissions).
- Red before: `main`'s `rules.mjs` and `kit-match.mjs` put under the new tests: 120 pass, 11 fail. Red: 1, 2, 3, 4, 5,
  5 (P8), 10, P7, and three `kit-match` tests (`rules.mjs matches the kit`, `every line in differences.json is still
  needed`, `rules.json matches the kit`). Green before: 6, 7, 8, 9 and both I1. See N1 for the count.
- Each guard taken out of `rules.mjs` by hand, one at a time, put back after:

| Taken out | Went red |
|---|---|
| The fork guard (`p.isCrossRepository !== false`) | 7 |
| The author's name and email | 8 |
| The audit-only commit (`changed.length > 0 && changed.every`) | both I1 tests |
| The `<main>..<head>` range | 6, on the listed file |

- Callers, read from the code (the Site is not in Graphify): `gateChecks` is called from `bashChecks` (ready, merge),
  `apiChecks` and `mcpChecks`; `readPr` from `gateChecks` and `previewLinkEdit`; `fileVerdicts` from `newestVerdict`
  only; `rulesProblems` from `checkRepo` and `kit-match.test.ts`. All are under `## Reaches`.
- Not run by me: `pnpm lint` and `pnpm typecheck`. CI's `quick check` at 6e51735 is their evidence.

## Acceptance criteria

| # | Result | Evidence |
|---|---|---|
| 1 to 5, 10 | PASS | Tests 1, 2, 3, 4, 5, 5 (P8) and 10 pass at 6e51735 and are red on `main`'s code |
| 6 | PASS | Test 6; red without the `<main>..<head>` range |
| 7 | PASS | Test 7; red without the fork guard |
| 8 | PASS | Test 8; red without the author guard |
| 9 | PASS | Test 9 passes (a heading then the verdict, a deleted file, a file outside `verdictPaths`) |
| 11 | PASS | `rules.test.ts` is 162 added lines and 0 removed; `kit-match.test.ts` 8 added, 0 removed. 131 pass |
| 12 | PASS | A search of `.claude/skills`, `CLAUDE.md`, `REVIEW.md` and `history.md` at 6e51735 for "pass line", "verdict comment" and "posts a/the verdict" finds nothing. `rules-length` passes |
| 13 | Not yet | It is this file's own trip: cherry-picked, no comment, no card. The builder reports it |
| P7 | PASS | The `kit-match` dotted-path test; red on `main`'s `kit-match.mjs` |
| Port | PASS | The table above |

## Edge cases

- Leaving mid-request: test 9 (a deleted audit file) and the red-before run; no readable file means refused. PASS.
- Slow or failed network: the existing "Could not read the pull request" tests (`rules.test.ts` lines 492 and 598)
  in the 131. PASS.
- The smallest phone: no page, worker, copy or layout changes. CI's `quick journeys` at 6e51735: success. PASS.
- WebKit: not run at this commit, and this container has none. The run is a sized one, so `quick journeys` ran
  Chromium only (`ci.yml` line 142). Nothing a browser draws is in the diff; the full run on `main` after the merge
  runs WebKit. Not a finding.

## CI at 6e51735

Every job ended; none red. Run 49635950867: `plan`, `rules`, `commit-authors`, `quick check`, `quick build`,
`quick journeys`, `quick gate`, all success; the `docs only` matrix placeholder skipped, as it is on a run that is not
docs only. Run 49635950852: `commit-authors`, success. Run 49635950660: `preview`, success. The body holds the preview
link line, starts with the two attribution lines and ends with `Requested by **McThayDT**`. Both commits are authored
and committed by McThayDT, each with a `Checked:` line. No live-state file is in the tree.

## Findings

UNIT: the body of #175, "Red before the change". TAG: Nit. REQUIREMENT: "Hashes, sizes and times are measured".
REASON: the body says 122 pass, 9 fail; the set-up it names gives 120 pass, 11 fail at this head. EVIDENCE: my run
above. The seven behaviour tests and P7 are the same in both; the difference is which `kit-match` bookkeeping tests
are red, which depends on whether `differences.json` and `rules.json` were already in their final state. EXPECTED: the
count matches the set-up named. FIX: one line of the body, when it is next edited; no file.

The kit-level nits in Framework's audit of #210 (the untested `verdictPaths` filter, the trimmed blank first line, the
`review` skill's Files line) apply here unchanged, the bytes being the same. They go upstream to the kit, not into
this port, and are not repeated as findings.

## Notes, not findings

- The forge risk is the owner's own choice (11:46 UTC, now in `owner-rules.md`). Nothing here widens it.
- One hook refusal on my side, reported: I first put `main`'s `rules.mjs` into a scratch worktree for the red-before
  run, and the next command there was refused with "The rule hooks of /tmp/site-review were not run for this call".
  I put the file back from 6e51735, ran the red-before and take-a-guard-out runs on a plain export outside any
  checkout, and removed the worktree.
