Current task: review of Site pull request #157 ("Move with anything" in the examples block), f3ea177 only.
Last commit: f3ea177 examined; this file is the only thing this review commits.
Next step: the builder marks it ready and merges on the full run's green; nothing to fix.
Open decisions: none.

# Site #157, "Move with anything" joins the examples block: implementation audit, cycle 1

**f3ea177 PASS**

Reviewed 2026-12-02, about 13:20 to 13:25 UTC, by a fresh reviewer (Fable 5.2, medium). Lane 2 (`src/`). The Site
is not in Graphify, so reaches were checked by search. `REVIEW.md` was read from `main` (a78b409); `main` has no
`docs/superpowers/features.md` yet, so the journeys in `tests/journeys/examples.journey.ts` were the rubric.

## The diff

Three files, 32 lines added, none removed: one entry in `src/examples/list.ts`, the page
`examples/move-with-anything/index.html` (byte-identical to `examples/open-a-window/index.html`, by `diff`), and
the share picture `public/examples/move-with-anything.png` (1200 by 630 PNG, 9409 bytes, the example playing with
"Colour changes 3"). No test, golden or `verify` step changed.

## Acceptance criteria

1. **The page builds and frames the example: met.** `pnpm build` wrote `dist/examples/move-with-anything/index.html`.
   Live on the preview (its `/version.txt` reads f3ea177), the page answers 200, has one `h1` "Move with anything",
   the title "Move with anything: an Automata example", and the frame's address is
   `https://automata-examples-preview.ruken-beta.workers.dev/move-with-anything/`. The safety header allows that
   address and the frame loaded with no console error, failed request or 4xx at any size.
2. **Three examples in roadmap order under "Start here": met.** The home page lists The page around the game, Open a
   window, Move with anything, in that order, at all 3 sizes.
3. **`tests/examples/block.test.ts` passes: met.** `pnpm test:node` here: 10 files, 116 tests pass.
4. **CI green: met for the draft's quick run.** On f3ea177 at 13:22 UTC: `quick check`, `quick build`,
   `quick journeys`, `quick gate`, `rules`, `plan`, `commit-authors`, `preview` all success. The full run starts
   when the pull request is marked ready; the merge waits for it.

## Reaches

`GROUPS` and `EXAMPLES` are read by `src/examples/block.ts`, `vite.config.ts`, `tests/examples/block.test.ts` and
`tests/journeys/examples.journey.ts`: a search of the tree finds no other reader, so the body's list is whole. The
journeys loop over `EXAMPLES` and pick `EXAMPLES.at(-1)`, so the new example is the one the "picking an example"
journey now opens.

## The live walk (preview at f3ea177; small phone 390×844, tablet 820×1180, computer 1440×900)

At each size: home, pick "Move with anything" from the list (tap on phone and tablet, click on computer), look at
0.5 s and 3.5 s, start the framed example, play, look again 3 s later, open every link, come back by the waitlist
link.

- **The names row on the phone (the earlier finding).** On the new page the picked name comes first, x 24 to 217,
  wholly inside the row (the fade starts near x 315), and "The page around" shows after it from x 217, so it is clear
  there is more to swipe to. One row, every name 44 px tall, no sideways page scroll (page width 390). On the home
  page the first name is picked (24 to 269) and "Open a wi" shows from 269; the new third name starts at 410, past
  the row's end at 366, and is reached by a swipe or Tab. That is how a row of names works; nits N5 and N6 from #155 stand unchanged.
- **The example plays in the frame.** New game starts it. Computer: Right then Down moved the square from the middle
  to the bottom right corner, and Space twice took "Colour changes" from 0 to 2 with the colour changing each time.
  Phone: a tap on the on-screen button took it from 0 to 1 and the stick and button show. Read 3 s apart, nothing
  that should move stood still and no number was stuck.
- **Every link opened live.** Home, the three example pages, Play full screen, `/#join`, Privacy and Font licences
  answer 200; "See its files" points at `examples/core/move-with-anything`, which is on Examples `main` (README.md,
  main.ts, messages, public, vite.config.ts). The share picture answers 200 as `image/png`. The share tags name the
  page's own title, line, address and picture.
- **Keyboard only (computer).** Tab goes through the three names, the frame, then Play full screen; each name shows a
  solid 3 px ring.
- **Words.** "Move a square with a finger, a gamepad, the keys, the mouse or a trackpad. Change any button in
  Controls." Plain, and true of what the example does. One main action (Play full screen), buttons 52 px tall.

## Findings

No Important finding.

- **Nit, standing (N1 from #155):** on a phone the frame is 340×190, and this example's first screen does not fit
  it: "New game" sits below the frame's edge until you scroll inside it. Same as the other two examples; it is on the
  list for the slice-end look. Nothing in this diff causes it.
- **Nit, for the walk's record:** in the headless browser the example shows "This device has no graphics card the
  game can use" over its first screen. That is this container, not a phone; it belongs to the Examples repo and is
  not judged here.
- **Note:** the new page and share picture are new pictures, so they go on the screens page at the slice end with
  the rest of the block.

## Housekeeping

The commit is authored by McThayDT and carries its `Checked:` line. The body opens with the attribution lines and
its last line is "Requested by **McThayDT**".
