# Feature map

Every journey a person takes through the site, one row each, with the journey test that proves it. A reviewer and a
walk use this as their list of journeys (`review`). `tests/docs/feature-map.test.ts` checks both ways: it fails when a
row names a file or a test that is not there (the row's title must be a test's own title), and when a journey test has
no row. A new journey gets a row in the pull request that adds its test.

Journeys run with `pnpm test:journeys` (Playwright: Chromium, WebKit and Firefox; small phone, tablet and computer).

## The demos

| Journey | Test file | Test |
| --- | --- | --- |
| The gallery lists every demo, filters them by kind, finds one by name and opens it | `tests/journeys/examples.journey.ts` | the gallery plays, filters and finds every demo |
| A demo's page shows it playing beside the names of the others, with big targets and readable words | `tests/journeys/examples.journey.ts` | a demo page shows its demo beside the names of the others |
| Picking an example opens its own page with it picked and offers Get Started | `tests/journeys/examples.journey.ts` | picking an example opens its own page, with it picked |
| On the smallest phone, upright and sideways, the example's frame gives the game a box it can fill (360 px tall or more upright, the 212 px box sideways). Upright, the picked name and the start of another name are visible | `tests/journeys/examples.journey.ts` | the example's frame gives the game a box it can fill |
| Change it live keeps the selected file name and the full line 7 error visible on phones, tablets and computers | `tests/journeys/examples.journey.ts` | Change it live shows the whole file name and mistake |
| Breaking the newest save keeps the status visible. The Deluxe note appears in frames at least 498 px wide and over 500 px tall | `tests/journeys/examples.journey.ts` | One more episode shows the save status and the Deluxe note when it fits |
| Wide world keeps the original frame dimensions at the same eight screen sizes | `tests/journeys/examples.journey.ts` | Wide world keeps its original frame size without a pane |
| Wide world, played for real in its frame, fills the game box the frame gives it, on every size | `tests/journeys/examples.journey.ts` | Wide world fills the game box its frame gives it |
| The first Tab on a demo page reaches the wordmark with the real example ready to try | `tests/journeys/examples.journey.ts` | the first Tab reaches the wordmark after the real example loads |
| On the smallest phone, upright and sideways, dragging up on Wide world's top bar or controls strip scrolls the page | `tests/journeys/examples.journey.ts` | swiping up on the top bar or controls strip scrolls the page |
| In both phone orientations, dragging up on the game itself leaves the page in place | `tests/journeys/examples.journey.ts` | swiping up on the game leaves the page still |
| On the smallest upright phone, Wide world shows "Use the buttons on the screen" without clipping | `tests/journeys/examples.journey.ts` | the whole touch hint fits in the 310 px frame during play |
| Play together fills the phone width and keeps the join controls and both scores in view on phones, tablets and computers | `tests/journeys/play-together.journey.ts` | Play together fits the join screen and scores in one frame |
| Play online shows both windows side by side on computers and keeps both open when switching by keyboard on smaller screens | `tests/journeys/play-online.journey.ts` | both games stay mounted across window switches and resizes |
| Two players join by room code, recover a broken match and reconnect after a cut line | `tests/journeys/play-online.journey.ts` | Play online joins, resyncs and reconnects |
| Every example has its page and its share picture | `tests/journeys/examples.journey.ts` | every example page is there, and its share picture |
| Every full-screen example address returns HTTP 200 | `tests/journeys/examples.journey.ts` | every example answers at its full-screen address |
| The keyboard reaches every example, with a ring you can see | `tests/journeys/examples.journey.ts` | the keyboard reaches every example with a ring you can see |
| Every game fills its phone frame with readable controls | `tests/journeys/examples.journey.ts` | the phone picture fills the game box before and during play |

## Hosting

| Journey | Test file | Test |
| --- | --- | --- |
| A missing page answers 404, says so, and offers the way home | `tests/journeys/not-found.journey.ts` | a missing page answers 404, says so, and offers the way home |
| Every page is sent with its safety headers, each once | `tests/journeys/hosting.journey.ts` | every page is sent with its safety headers, each once |
| The licence notices of both fonts are served as plain text | `tests/journeys/hosting.journey.ts` | the licence notices of both fonts are served as plain text |
| The build says which commit it was made from | `tests/journeys/hosting.journey.ts` | the build says which commit it was made from |
| The live address serves this build | `tests/journeys/live.journey.ts` | the live address serves this build |

## Home

| Journey | Test file | Test |
| --- | --- | --- |
| The home page shows the claim and sections in order | `tests/journeys/home.journey.ts` | the home page shows the claim and sections in order |
| The home page offers four real demos and the count of the rest | `tests/journeys/home.journey.ts` | the home page offers four real demos and the count of the rest |
| One request reads as three steps, by mouse and by keyboard | `tests/journeys/home.journey.ts` | one request reads as three steps, by mouse and by keyboard |
| The art style switch redraws the picture, which also turns with the arrow keys or a drag | `tests/journeys/home.journey.ts` | the art style switch redraws the picture, and the picture turns with the keys |
| The prompt copies whole, with the command that works | `tests/journeys/home.journey.ts` | the prompt copies whole, with the command that works |
| The keyboard reaches every link and control, with a ring you can see | `tests/journeys/home.journey.ts` | the keyboard reaches every link and control, with a ring you can see |
| The hero canvas has a visible focus ring on every side | `tests/journeys/home.journey.ts` | the hero focus ring clears every clipping ancestor |
| File paths leave room for editor names at intermediate widths | `tests/journeys/home.journey.ts` | file paths and editor names never overlap on tablets or landscape phones |
| Start free stays in view on a landscape phone and tablet | `tests/journeys/home.journey.ts` | a primary action fits above the fold in landscape |
| The font licences link opens the licence notices | `tests/journeys/home.journey.ts` | the font licences link opens the licence notices |

## Responsive layout

| Journey | Test file | Test |
| --- | --- | --- |
| Read every tab on Home and How AI Uses It and see the active art style on a phone | `tests/journeys/layout.journey.ts` | phone tabs stay in view and the selected look sits inside its track |
| Scroll sideways to read file descriptions and tool names without losing row alignment | `tests/journeys/layout.journey.ts` | wide listings keep their columns and signal more text to the right |
| Scroll to the end of the edit in Step 03 and see the fade disappear | `tests/journeys/layout.journey.ts` | the quick start fades a clipped edit after the fonts load |
| Find Play now, Copy remix prompt and Source together on a tablet | `tests/journeys/layout.journey.ts` | tablet gallery actions share one row on every card |

## Motion

| Journey | Test file | Test |
| --- | --- | --- |
| The wheel eases 100 pixels until motion is reduced | `tests/journeys/motion.journey.ts` | the wheel eases 100 pixels until motion is reduced |
| Anchors hand focus to the section below the bar, and Back returns | `tests/journeys/motion.journey.ts` | anchors hand focus to the section below the bar, and Back returns |
| Stamps land once, and are plain when motion is reduced | `tests/journeys/motion.journey.ts` | stamps land once, and are plain when motion is reduced |
| Every page works without scripts | `tests/journeys/motion.journey.ts` | every page works without scripts |

## Nav

| Journey | Test file | Test |
| --- | --- | --- |
| Start free opens Get Started from the bar, the hero, the closing and a demo | `tests/journeys/nav.journey.ts` | Start free opens Get Started from the bar, the hero, the closing and a demo |
| The phone menu opens every page, marks the current one and closes | `tests/journeys/nav.journey.ts` | the phone menu opens every page, marks the current one and closes |
| Every route has shared navigation, no signup, readable text and full targets, on phones, tablets and computers | `tests/journeys/nav.journey.ts` | every route has shared navigation, no signup, readable text and full targets |

## Share

| Journey | Test file | Test |
| --- | --- | --- |
| The share picture is 1200 by 630 and each page names one picture | `tests/journeys/share.journey.ts` | the share picture is 1200 by 630 and each page names one picture |

## Start

| Journey | Test file | Test |
| --- | --- | --- |
| Five steps use real starter commands | `tests/journeys/start.journey.ts` | five steps use real starter commands |

## Waitlist

| Journey | Test file | Test |
| --- | --- | --- |
| Privacy explains how to leave and that sign-ups have stopped | `tests/journeys/waitlist.journey.ts` | privacy explains how to leave and that sign-ups have stopped |
| A confirm link still confirms, and an old one says it expired | `tests/journeys/waitlist.journey.ts` | a confirm link still confirms, and an old one says it expired |
| A leave link removes the address | `tests/journeys/waitlist.journey.ts` | a leave link removes the address |
| One-click unsubscribe removes the address | `tests/journeys/waitlist.journey.ts` | one-click unsubscribe removes the address |
| The kept pages and redirects protect tokens | `tests/journeys/waitlist.journey.ts` | the kept pages and redirects protect tokens |

## Proof and API

| Journey | Test file | Test |
| --- | --- | --- |
| The API page lists every package, and typing or picking a package narrows it | `tests/journeys/api.journey.ts` | the API page lists every package, and typing or picking a package narrows it |
| On a 360 by 640 phone the first name is in the first screen, and the placeholder is easy to read | `tests/journeys/api.journey.ts` | on a 360 by 640 phone the first name is in the first screen, and the placeholder is easy to read |
| All API names are readable without a filter | `tests/journeys/api.journey.ts` | all API names are readable without a filter |
| The proof page shows each fact with where it is read from, and the toolkit's commit | `tests/journeys/proof.journey.ts` | the proof page shows each fact with where it is read from, and the toolkit's commit |
| The proof page stamps the claims that name a proof, and no others | `tests/journeys/proof.journey.ts` | the proof page stamps the claims that name a proof, and no others |
| Llms.txt and llms-full.txt are plain text and link only to pages that are there | `tests/journeys/hosting.journey.ts` | llms.txt and llms-full.txt are plain text and link only to pages that are there |
| A page under another marks its part of the site in the bar and the phone menu | `tests/journeys/nav.journey.ts` | a page under another marks its part of the site in the bar and the phone menu |

## Agents, docs and search

| Journey | Test file | Test |
| --- | --- | --- |
| How AI Uses It shows one checked change, lists every tool and opens the short map | `tests/journeys/agents.journey.ts` | How AI Uses It shows one checked change, lists every tool and opens the short map |
| Get Started offers one prompt or three package managers, and every written guide | `tests/journeys/docs.journey.ts` | Get Started offers one prompt or three package managers, and every written guide |
| Copy puts the selected prompt or commands on the clipboard | `tests/journeys/docs.journey.ts` | Copy follows the selected setup tab and omits shell prompts |
| The list beside a guide marks the part being read and jumps below the bar | `tests/journeys/docs.journey.ts` | the list beside a guide marks the part being read and jumps below the bar |
| Search traps focus and restores each opener | `tests/journeys/search.journey.ts` | Search traps focus and restores each opener |
| Search finds pages, guides, demos and API names and opens the pick | `tests/journeys/search.journey.ts` | Search finds pages, guides, demos and API names and opens the pick |
| Closing phone search restores keyboard focus | `tests/journeys/search.journey.ts` | phone search returns keyboard focus to a visible control |
| Touch search hides keyboard hints | `tests/journeys/search.journey.ts` | Touch search hides keyboard hints |
| Each guide links to its sections and the next page and fades wide code on phones | `tests/journeys/docs.journey.ts` | Each guide links to its sections and the next page and fades wide code on phones |
| Short desktop screens show the full current guide and separate paragraphs | `tests/journeys/docs.journey.ts` | Short desktop screens show the full current guide and separate paragraphs |

## Studio, How it's built and Showcase

| Journey | Test file | Test |
| --- | --- | --- |
| Studio is a preview, compares with the free kit, and its closed list takes nothing | `tests/journeys/studio.journey.ts` | Studio is a preview, compares with the free kit, and its closed list takes nothing |
| How it's built shows the pins, the layers, six decisions, both front doors and the credits | `tests/journeys/architecture.journey.ts` | How it's built shows the pins, the layers, six decisions, both front doors and the credits |
| Showcase and the studio logos show only when the address asks for them | `tests/journeys/showcase.journey.ts` | Showcase and the studio logos show only when the address asks for them |
| The logo strip can be paused, and the placeholder games filter but cannot be played or sent | `tests/journeys/showcase.journey.ts` | the logo strip can be paused, and the placeholder games filter but cannot be played or sent |
