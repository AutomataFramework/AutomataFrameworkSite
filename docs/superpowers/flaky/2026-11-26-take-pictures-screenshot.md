# `pnpm build` screenshot refusal

Cause: race condition suspected (a screenshot taken before Chromium had drawn the page; #128 made it wait for two
drawn frames), never proven. `scripts/take-pictures.ts` and the picture step were deleted in `b6954ec` (2026-11-27,
"Reset the site to one coming-soon page"); the build is now `vite build` and takes no screenshots.

- Seen: 1 in 195 builds, 2026-11-26, `scripts/take-pictures.ts`.
- What: Chromium refused a screenshot. #128 now waits for two drawn frames and names the picture if it fails again.
- Checked 2026-12-01: `scripts/take-pictures.ts` is not on `main` at `f8c2325`, and no build has failed since the reset.
- Gap: none left; nothing in the build takes a screenshot.

Closed: 2026-12-01, script deleted in `b6954ec`.
