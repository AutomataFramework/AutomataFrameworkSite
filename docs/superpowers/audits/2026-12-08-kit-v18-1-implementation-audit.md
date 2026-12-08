Task: implementation review of kit v18, Site #164 (lane 3). Last commit: 371e527 judged. Next step: builder cherry-picks this file, reviewer rechecks the new head. Open decisions: none.

# Kit v18 implementation audit, round 1: Site #164

Verdict: **371e527 PASS**. Reviewer: fresh session, Fable 5.2, medium.
Examined: `REVIEW.md` from `main`, the pull request body (criteria, `## Edge cases`, `## Reaches`) and the diff
`origin/main...371e527d241f35a29026317074c4d4d9bc6d61a4`.
Source: `mcthaydt/claude-md-kit`, cloned here, tags `v15` and `v18` (558b682, the tip of its default branch).

Audit all of your work for completeness, consistency, cohesion, and harmony, both within itself and relative to the spec
and relative to the codebase. Assume nothing. Verify everything. Investigate any incomplete implementations or incomplete
integrations. Do your best work.

## What was checked

- Kit carried faithfully: for each kit file, the added and removed lines of the kit's `git diff v15 v18 -- apps/<file>`
  were compared by program with those of this pull request's diff. `.claude/hooks/rules.mjs`, `.claude/hooks/rules.test.ts`,
  the `build` and `staged-path` skills and `REVIEW.md` are identical to the kit's change. `.claude/kit-version.json` is the
  kit's file at `v18` byte for byte (Base 18, Apps 12; it said 8 and 8 before). The `review` skill
  is the kit's file at `v18` byte for byte.
- No kit file under `apps/` changed between v15 and v18 other than those; the rest of the kit's diff is `core/`, `games/`,
  `hooks/`, `paste/`, `README.md` and `versions.json`, none of which a repo carries.
- Sonnet: `git grep -il sonnet` at 371e527 finds only `owner-rules.md` (the lines that record the switch and the new line), `history.md`, the plan audit, and the
  fixture in `tests/scripts/check-commit-authors.test.ts` (a Sonnet co-author line must be refused).
  No role, Settings line, skill, hook or workflow default names Sonnet.
- No workflow, script or settings file here names a model default.
- Owner rule: `docs/superpowers/owner-rules.md` gains exactly one line, dated 2026-12-08 12:20 UTC, quoting "we don't use
  sonnet anymore, we use opus instead" and saying that where a model is needed and Settings names none it is Opus 5.5.
  Every existing line is unchanged. It agrees with Settings in `CLAUDE.md` ("a role not listed is Opus 5.5").
- `docs/superpowers/history.md` gains one Setup line for the update, naming tag `v18` and commit 558b682, which match the kit.
- Commits `origin/main..371e527`: every one authored by McThayDT, each with a `Checked:` line, no co-author or session
  line (the `commit-authors` job is green).
- `## Reaches`: `rules.mjs` is named only by `.claude/settings.json`, `launch.mjs`, its own test, the `release` skill and
  CI; no product code imports it and no exported product symbol changes. The skills and `REVIEW.md` are read by
  sessions only. Agreed with the body.
- Standing rules in `REVIEW.md`: the diff touches no screen, journey, package or picture, so none of them is in play.
  No private game name is added.

## Edge cases

No product file changes (hooks, skills, rules text, docs), so each case is one line on why it cannot happen, as `build`
allows, with the CI job that ran the product unchanged.

- Leaving mid-request: PASS. No request, page or save is touched by this diff.
- Slow or failed network: PASS. No network call in the product is touched.
- The smallest phone: PASS. No screen or layout is touched.
- WebKit: PASS. No browser code is touched; `quick journeys` ran and is green.

## CI at 371e527

Every job had ended when read (runs 48059709840, 48059710251 and 48059710170):

- quick gate: success
- quick journeys: success
- quick build: success
- quick check: success
- the full check matrix (shown by its unexpanded name, "needs.plan.outputs.docs == 'true' && matrix.check || ..."): skipped
- plan: success
- rules: success
- commit-authors: success
- commit-authors (second run): success
- preview: success

The one job not green is skipped, not failed: it is the full check matrix, which `plan` turns off for a quick run; a
skipped job has no log to read. Every quick job that stands in for it is green, and so is `quick gate`.

## Findings

No Important finding.
