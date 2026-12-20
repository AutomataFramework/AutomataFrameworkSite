# Independent review

Use the base branch guidance. Read the requested outcome and inspect the current diff independently of the implementation summary.

## Evidence

- Checks show which commands passed for this revision.
- Review judges whether the change solves the problem and what could break.
- Trace changed behavior and failure paths. Reproduce issues locally and on the current private preview when available.
- State what you could not verify and why.

## Decisions

- Block incorrect behavior, security or privacy failures, data loss, broken accessibility and missing coverage for material risks.
- Record optional polish and unrelated cleanup as follow-ups.
- Give the consequence and reproduction steps for each blocker. Report each finding in this format.

`file:line | blocking or follow-up | evidence | expected behavior | fix`

## Experience

- Apply the “drunk grandma” test. Can a first-time user tell what happens next from the plain words on screen?
- Show screenshots inline with each real device’s screen size and orientation. Check a small phone, tablet and computer in every supported orientation. Record missing device checks.
- Navigate with the keyboard alone and check visible focus through dialogs and validation failures.
- Test authentication and permission boundaries across users and roles.
- Exercise create, read, update and delete flows, including empty, loading and error states.
- Inspect preview responses and logs for secrets and real user data. Neither may appear.

- Inspect public text and logs for sensitive data. Check identity, permissions and bypass paths on workflow changes.
  A failed, cancelled or unexpectedly skipped required check must block the merge.
- Use the private preview and compare each changed view with its owner-approved mockup at real device sizes.
  Missing, added or reshaped elements and differences over 8 px need correction or approval. Minor spacing and a
  one-line change in wrapping with all text visible are nits. Measure contrast, spacing and overlap.
- Check touch, gamepad, keyboard with visible focus, mouse and trackpad. Verify English and Spanish.
  For playable content target 60 fps and keep at least 30 fps.
- Check the examples frame on a small phone, tablet and computer. Try scrolling from the controls strip,
  tabbing to offscreen names and entering and leaving full screen. Check enlarged text in both languages.
- Verify existing confirmation and leave links with local seed data. Keep addresses and tokens out of previews and logs.
- Check that PR edits rerun `commit-authors` independently and cannot replace a failed `gate`.
- Verify all three browser projects run once on main with local services. Keep browser runs out of PR CI.
- Keep `--disable-quic` scoped to Chromium Playwright options for concurrent cross-origin Worker loads; frame `100svh` bordered captures to include all four borders and check fractional container heights separately.

## Re-check

Have an independent reviewer reproduce each blocker on the original revision and repeat the same steps on the fix. Check for regressions and identify the reviewed commit before clearing it.
