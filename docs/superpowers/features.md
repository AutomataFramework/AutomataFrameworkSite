# Feature map

Every journey a person takes through the site, one row each, with the journey test that proves it. A reviewer and a
walk use this as their list of journeys (`review`). `tests/docs/feature-map.test.ts` checks both ways: it fails when a
row names a file or a test that is not there (the row's title must be a test's own title), and when a journey test has
no row. A new journey gets a row in the pull request that adds its test.

Journeys run with `pnpm test:journeys` (Playwright: Chromium, WebKit and Firefox; small phone, tablet and computer).

## The home page

| Journey | Test file | Test |
| --- | --- | --- |
| The page says what Automata Framework is, and that it is coming soon | `tests/journeys/home.journey.ts` | the page says what Automata Framework is, and that it is coming soon |
| The keyboard reaches every link and field, with a ring you can see | `tests/journeys/home.journey.ts` | the keyboard reaches every link and field, with a ring you can see |
| The font licences link opens the licence notices | `tests/journeys/home.journey.ts` | the font licences link opens the licence notices |

## The examples

| Journey | Test file | Test |
| --- | --- | --- |
| The home page shows the examples above the waitlist, the first one running | `tests/journeys/examples.journey.ts` | the home page shows the examples above the waitlist, the first one running |
| Picking an example opens its own page with it picked; "Put your name on the waitlist" goes back to the form, with room above it | `tests/journeys/examples.journey.ts` | picking an example opens its own page, with it picked |
| On the smallest phone, upright and sideways, the example's frame gives the game a box it can fill (360 px tall or more upright, the 212 px box sideways). Upright, the picked name and the start of another name are visible | `tests/journeys/examples.journey.ts` | the example's frame gives the game a box it can fill |
| Change it live keeps the selected file name and the full line 7 error visible on phones, tablets and computers | `tests/journeys/examples.journey.ts` | Change it live shows the whole file name and mistake |
| Breaking the newest save keeps the status visible. The Deluxe note appears in frames at least 498 px wide and over 500 px tall | `tests/journeys/examples.journey.ts` | One more episode shows the save status and the Deluxe note when it fits |
| Wide world keeps the original frame dimensions at the same eight screen sizes | `tests/journeys/examples.journey.ts` | Wide world keeps its original frame size without a pane |
| Wide world, played for real in its frame, fills the game box the frame gives it, on every size | `tests/journeys/examples.journey.ts` | Wide world fills the game box its frame gives it |
| The first Tab on the home page reaches the wordmark with the real example ready to try | `tests/journeys/examples.journey.ts` | the first Tab reaches the wordmark after the real example loads |
| On the smallest phone, upright and sideways, dragging up on Wide world's top bar or controls strip scrolls the page | `tests/journeys/examples.journey.ts` | swiping up on the top bar or controls strip scrolls the page |
| In both phone orientations, dragging up on the game itself leaves the page in place | `tests/journeys/examples.journey.ts` | swiping up on the game leaves the page still |
| On the smallest upright phone, Wide world shows "Use the buttons on the screen" without clipping | `tests/journeys/examples.journey.ts` | the whole touch hint fits in the 310 px frame during play |
| Play together fills the phone width and keeps the join controls and both scores in view on phones, tablets and computers | `tests/journeys/play-together.journey.ts` | Play together fits the join screen and scores in one frame |
| Play online shows both windows side by side on computers and keeps both open when switching by keyboard on smaller screens | `tests/journeys/play-online.journey.ts` | both games stay mounted across window switches and resizes |
| Two players join by room code, recover a broken match and reconnect after a cut line | `tests/journeys/play-online.journey.ts` | Play online joins, resyncs and reconnects |
| Every example has its page and its share picture | `tests/journeys/examples.journey.ts` | every example page is there, and its share picture |
| Every full-screen example address returns HTTP 200 | `tests/journeys/examples.journey.ts` | every example answers at its full-screen address |
| The keyboard reaches every example, with a ring you can see | `tests/journeys/examples.journey.ts` | the keyboard reaches every example with a ring you can see |

## The waitlist

| Journey | Test file | Test |
| --- | --- | --- |
| The form asks for an email and the first editor, plainly, nothing too small or too faint | `tests/journeys/waitlist.journey.ts` | the form asks for an email and the first editor, plainly, with nothing too small or too faint |
| Join, confirm from the email, and leave again | `tests/journeys/waitlist.journey.ts` | join, confirm from the email, and leave again |
| Join with the keyboard alone, with a ring on every stop | `tests/journeys/waitlist.journey.ts` | join with the keyboard alone, with a ring you can see on every stop |
| No pick, or "Not sure yet", joins with no editor | `tests/journeys/waitlist.journey.ts` | no pick, or "Not sure yet", joins with no editor |
| An address the browser lets through but that cannot be one says what to fix | `tests/journeys/waitlist.journey.ts` | an address the browser lets through but that cannot be one says what to fix |
| A mail app's one-click unsubscribe takes the address off the list | `tests/journeys/waitlist.journey.ts` | a mail app's one-click unsubscribe takes the address off the list, even from the first of two emails |
| A bot that fills the hidden field stores nothing and is sent nothing | `tests/journeys/waitlist.journey.ts` | a filled hidden field stores nothing and sends nothing, and says the same as any other post |
| The waitlist's pages carry the safety headers and keep their tokens to themselves | `tests/journeys/waitlist.journey.ts` | the waitlist's pages and answers carry the safety headers, and keep their tokens to themselves |
| On a narrow phone you can still tap the privacy link as the title font loads | `tests/journeys/waitlist.journey.ts` | the privacy link stays under the pointer when the editor titles change font |
| The privacy page says who keeps the email, what, why, where, for how long, and how to leave | `tests/journeys/waitlist.journey.ts` | the privacy page says who keeps the email, what, why, where, for how long, and how to leave |

## Hosting

| Journey | Test file | Test |
| --- | --- | --- |
| A missing page answers 404, says so, and offers the way home | `tests/journeys/not-found.journey.ts` | a missing page answers 404, says so, and offers the way home |
| Every page is sent with its safety headers, each once | `tests/journeys/hosting.journey.ts` | every page is sent with its safety headers, each once |
| The licence notices of both fonts are served as plain text | `tests/journeys/hosting.journey.ts` | the licence notices of both fonts are served as plain text |
| The build says which commit it was made from | `tests/journeys/hosting.journey.ts` | the build says which commit it was made from |
| The live address serves this build | `tests/journeys/live.journey.ts` | the live address serves this build |
