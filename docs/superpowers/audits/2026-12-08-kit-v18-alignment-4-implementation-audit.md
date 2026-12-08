# Kit v18 alignment, unit K-S (Site #166): implementation audit 1

- Task: review Site pull request #166 at c7b7389 (unit K-S of Framework `docs/superpowers/specs/2026-12-08-kit-v18-alignment-design.md`).
- Last commit: c7b7389 (the judged head; this file is the only thing this review adds).
- Next step: the builder cherry-picks this file; the reviewer confirms the new head in words.
- Open decisions: none.

**Verdict: c7b7389 PASS.** 0 Important, 2 Nits, 1 note for the coordinator.

Reviewer: Fable 5.2, medium, fresh session, 2026-12-08 16:59 UTC (`date -u`). Lane 3. `REVIEW.md` and the feature
map were read from `main` (70e07be). Site is not in Graphify, so `## Reaches` was checked by hand. Compared against
Framework 0022990 (K-F's merge) and a fresh clone of `mcthaydt/claude-md-kit` at tag `v18` (558b6826, read back with
`git rev-parse`).

## What was checked, and how

| # | Check | How it ran | Result |
| --- | --- | --- | --- |
| 1 | Pinned kit equals kit v18 | `cmp` of each of the 19 `.claude/kit/**/*.kit` files with `apps/` in the v18 clone | 19 of 19 the same |
| 2 | Pinned kit and hook code equal Framework 0022990 | `diff -rq` of `.claude/kit`; `cmp` of `kit-match.mjs`, `kit-match.test.ts`, `rules.mjs`, `rules.test.ts`, `permissions.test.ts`, `check.mjs`, `launch.mjs` | only `differences.json` differs (as planned); all 7 hook files the same |
| 3 | Rule text equals the kit | `diff` of `CLAUDE.md`, `REVIEW.md`, `settings.json`, `after-compaction.md`, `kit-version.json` and the 8 kit skills with the v18 clone | every differing line is a blank fill or a listed line: O1 and O4 (`CLAUDE.md`), the hooks line (`release`). `build`, `owner-updates`, `review`, `staged-path`, `visual-check`: no difference at all |
| 4 | Every `differences.json` reason has an owner rule | read each of the 8 entries; diffed the file with Framework's | Site's list is Framework's minus O2, O3, the `build` names line and the `REVIEW.md` lesson (Framework-only lines Site does not have), plus nothing. Reasons: O1 (12-02 02:47), O4 (12-08 15:33), P1 (12-03 01:08), P2 (D2, 12-08 15:35); each is in `owner-rules.md` |
| 5 | Every check enforces | read `rules.json`: 16 checks, all `enforce`; `watching` is `[]`; then set `checked` to `observe`, and `previewLink` to `off`, in turn | the kit-match test went red both times |
| 6 | The hooks really block, with Site's own `rules.json` | fed the real `rules.mjs` PreToolUse events (no `gh` call made) | refused, exit 2: `--no-verify`, `--force`, `--squash`, `--admin`, a commit with the right author and no `Checked:` line, a merge of #166 with no PASS ("Lane 3 needs a PASS naming c7b7389") |
| 7 | The four D2 steps get through | same harness, real repo path | exit 0: `POST` and `PUT` `pulls/166/ccr/convert_to_draft`, `POST .../ccr/comments/123/resolve`, `POST .../requested_reviewers` (with `-X` and with fields only), `POST .../comments/123/replies` |
| 8 | Nothing else gets through with them | same harness | refused: `DELETE .../requested_reviewers`, `PATCH pulls/166 -f state=closed`, `-f base=other`, `PUT .../update-branch`, `POST .../reviews`, `POST .../merges`, `POST git/refs`, `DELETE git/refs/heads/x`, a method held in a variable, and a `..` path built on a D2 route |
| 9 | `verify` has no blanks | `diff` with the kit's template; the kit-match "blank left" check; then put `<start commands>` back | all 7 blanks filled (9 hits of 7 blanks, as the body counts); red when one is put back |
| 10 | `verify` works when followed | ran its start commands on c7b7389 (install done before): both addresses answered 200 in 5 s after `pnpm build` began (16:59:06 to 16:59:11 UTC); `/nothing` answered 404; Chromium at 1280 by 720 | "Coming soon.", the four examples in the list, the frame, "Be first in line." below the examples (y 1500 against 510), "Add me to the list", "Font licences" all found on the page |
| 11 | kit-match goes red on drift | 17 one-line changes to real files, one at a time, test run after each, file restored | red every time (list below) |
| 12 | The G4 claim | `git grep` on `origin/main` (70e07be) for "refuses a merge whose changed pictures have no recorded approval" in `release` | 1 hit: the sentence was already there, so G4 was not a gap in Site. It is still there at c7b7389 |
| 13 | `owner-rules.md` (G14) | each Framework line the spec lists for Site (31, 38, 41, 43, 45, 46, 53, 55, 56, 58, 59, 73, 79, 82, 85 to 88 at 45437ff) looked up by exact text; each of the 23 added lines looked up in Framework 0022990 | none missing; all 23 added lines are byte-equal to a Framework line; D1 (Editors only) is rightly absent |
| 14 | Hook tests and blanks | `bun test ./.claude/hooks/` (Bun 1.4.4) and `node .claude/hooks/rules.mjs --check` at c7b7389 | 117 pass, 0 fail, 709 expects; "No blank left." |
| 15 | Row limits | `fold -w 120` and count | `CLAUDE.md` 160 of 160, `release` 200 of 200, `review` 80 of 80, `staged-path` 90 of 90, `visual-check` 73, `build` 93, `gauntlet` 59, `owner-updates` 38, `REVIEW.md` 50; no limit raised |
| 16 | Scope | `git diff --name-only origin/main...c7b7389` | 34 files, all under `.claude/{kit,hooks,skills}/`, `CLAUDE.md` or `docs/superpowers/owner-rules.md`; no workflow, `this-repo`, `queue.md` or product file; no live-state file at the head |
| 17 | Commits and body | `git log` of the 5 commits; the body from `gh api .../pulls/166` | all authored by McThayDT, each with a `Checked:` line, no Claude trailer; the body has `## Lane` 3, criteria, `## Reaches`, the preview link line, the differences list (criterion 7), and ends "Requested by **McThayDT**" |
| 18 | P1 | `rules.json` has `planAudit` (specs and plans) and `previewLink`; its marker equals `bodyMarker` in `scripts/preview.ts` line 31 | present, enforcing, marker the same; the P1 tests are in the 117 |

### Drift runs (check 11)

Each made the kit-match test fail, naming the file: G1's sentence cut from `CLAUDE.md`; one kit word changed in
`CLAUDE.md` ("playable" to "working"); a kit word changed on a filled line ("Never force-push" to "Rarely"); a word
changed in `build`; G7's sentence cut from `review`; a line changed in `after-compaction.md`; a line commented out in
`launch.mjs`; a line added to `rules.mjs`; a listed P2 line edited in `rules.mjs` (so `DELETE` would pass: 2 tests
red, the file and the stale entry); a deny rule deleted from `settings.json`; kit text changed on a filled
`settings.json` line; `checked` to `observe`; `previewLink` to `off`; an unlisted key in `rules.json`;
`kit-version.json` base 18 to 8; a `verify` blank put back; a pinned `.kit` file edited; a watch added with no reason.
Review focus 1 (a retyped sentence with one word changed) is covered by real runs, not only by case 5. The test reads
no network: `kit-match.mjs` and its test import only `node:fs` and `node:path`.

## Acceptance criteria

1. Kit match test, in CI (`rules` job, `ci.yml` 191 to 203, runs on every run), pinned, no network: **met** (checks 1, 11).
2. G1 to G12 and G15 gone; "No blank left.": **met** (checks 3, 9, 14).
3. Every check `enforce`; hook tests pass: **met** (checks 5, 6, 14).
4. P1 with Framework's tests: **met** (checks 2, 18).
5. `owner-rules.md`: **met** (check 13).
6. Rules-length test passes, no limit raised: **met** (checks 14, 15).
7. The body lists every remaining difference and every gap closed: **met** (checks 3, 4, 17). I found no differing line the body leaves out.
8. `verify` filled and followed: **met** (checks 9, 10).

## Reaches

Read by hand (no Graphify for Site). `rules.mjs` has no importer: `rules.test.ts`, the four hook entries of
`.claude/settings.json`, `launch.mjs` and the `rules` CI job read it by path, as the body says. `kit-match.mjs` is
imported only by `kit-match.test.ts`. No caller is left out. The tests listed ran (check 14, and CI below).

## Feature map

`docs/superpowers/features.md` on `main`: no journey is touched; no page, function or screen file is in the diff.

## Edge cases

- **Leaving mid-request:** the Stop hook's `stop_hook_active` case is in `rules.test.ts`, run here (117 pass). PASS.
- **Slow or failed network:** the kit-match test reads only repo files (imports checked); the hook's "could not
  read" refusals (`hookError`, `previewLinkEdit` case 3) are tests in the 117, run here. PASS.
- **The smallest phone:** no screen changes; CI job `quick journeys` at c7b7389 ran the journeys and is green. PASS.
- **WebKit:** no screen changes; this container has no WebKit; CI job `quick journeys` at c7b7389 is green. PASS.

## CI at c7b7389 (every job ended; run 48111482470 and its two side runs)

`plan` success; `rules` success; `commit-authors` success (twice: the gate's and the body-edit run's); `quick check`
success; `quick build` success; `quick journeys` success; `quick gate` success; `preview` success; the `docs only`
matrix job skipped (it runs only for docs-only changes, `ci.yml` 236). None red, none still running.

## Findings

UNIT: `.claude/skills/verify/SKILL.md`, known failures. TAG: Nit. REQUIREMENT: criterion 8 (a fresh session can
follow it). REASON: it says the example frame "stays black" in a container; here it showed a black frame with a white
"Loading" bar that never ends. EVIDENCE: the 1280 by 720 shot of check 10. EXPECTED: the words match what a session
sees. FIX: say "stays black or stuck on Loading" when `verify` is next touched; only that file.

UNIT: `.claude/skills/verify/SKILL.md`, the start time. TAG: Nit. REQUIREMENT: Report honestly (times measured).
REASON: "24 seconds from a clean clone ... install and build included" is the builder's measured time and I could not
repeat that exact figure, since my install was already done; mine was 5 s for build and start. Not wrong, only
not re-measured. FIX: none needed; re-time it when the skill is next touched.

Note for the coordinator (not a finding against #166): review focus 3 (the pull request goes ready and merges through
the blocking hooks, no check set back to `observe` on the way) cannot be judged yet: #166 is still a draft. At
c7b7389 no commit lowers a mode. Also seen: a git write from a scratch worktree of this repo is refused with
`hookError` ("the rule hooks ... were not run for this call"), which is the hooks working; this file was written from
the repo's own checkout instead.

## Not checked

- The 24-second clean-clone time (see the second Nit).
- The waitlist journey by hand (type an email, confirm, leave): no product code changed; CI's journeys ran it.
- Tablet and small-phone shots: no screen changes in this unit; the spec asks for the computer profile only.
