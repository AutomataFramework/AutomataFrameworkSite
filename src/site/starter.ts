import type { SiteFacts } from '../facts/site-facts.ts'

/**
 * The command that makes a game today. npm's plain `create automata` only says that it is not ready, and the 3D starter
 * needs a package that is not on npm yet, so the site sends people to the preview of the 2D starter.
 * `tests/site/starter.test.ts` fails once the facts show the 3D package on npm, which is when to switch this to `--3d`.
 */
export const CREATE = 'npm create automata@preview my-game -- --2d'
export const CREATE_PNPM = 'pnpm create automata@preview my-game --2d'
export const CREATE_BUN = 'bun create automata@preview my-game --2d'

export const PREVIEW_NOTE = 'It is a preview, so formats may change.'

/** A prompt for Claude, ChatGPT or Gemini: make the starter, read its guide, then do `wish`. */
export const askFor = (wish: string) => `Run "${CREATE}", install it, read AGENTS.md, and ${wish}`

export const FIRST_PROMPT = askFor('turn it into a cozy game where you collect glowing coins.')
export const DOCS_PROMPT = askFor('start the game so I can play it.')

/** The version the packages carry, without the preview's build number. */
export const previewVersion = (facts: SiteFacts) =>
  facts.sources.npm['create-automata']?.version.split('-')[0] ?? ''

/** One line of the 2D starter's `public/content/yard.json`, as the starter writes it. */
export function yardLine(facts: SiteFacts, id: string, height?: number) {
  const thing = facts.yard.find((one) => one.id === id)
  if (!thing) throw Error(`The starter's yard has no "${id}".`)
  const { x, y } = thing.position2D
  return `{ "id": "${id}", "position2D": { "x": ${x}, "y": ${height ?? y} } }`
}

/** The change the site shows from start to finish. Every line of it was run on the published starter. */
export const CHANGE = {
  ask: 'Move the second coin up a little and make sure it still looks good on iPhone.',
  coin: 'coin-2',
  height: 110,
  session: [
    '→ check_game {}',
    '← All good. The game is ready to play.',
    '',
    '→ take_screenshot { "size": "phone" }',
    '← Saved a picture of the game on a phone as shots/phone-0.png.',
    '',
    '→ replay_plays {}',
    '← All 3 plays end the same as when they were kept.',
  ],
}
