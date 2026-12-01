# `pnpm build` screenshot refusal

Cause: not found yet (Chromium refused a screenshot).

- Seen: 1 in 195 builds, 2026-11-26, `scripts/take-pictures.ts`.
- What: Chromium refused a screenshot. #128 now waits for two drawn frames and names the picture if it fails again.
- Open: not proven fixed.
