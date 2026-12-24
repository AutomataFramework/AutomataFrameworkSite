import type { SiteFacts } from '../../facts/site-facts.ts'
import { code, panel, term } from '../code.ts'
import { icon } from '../icons.ts'
import { eyebrow, more, pageHead, ticks } from '../parts.ts'
import { CREATE, CREATE_BUN, CREATE_PNPM, PREVIEW_NOTE, yardLine } from '../starter.ts'

const step = (id: string, no: number, title: string, words: string, shown: string) =>
  `<section class="band snug step${no % 2 ? ' tint' : ''}" id="${id}" aria-labelledby="${id}-title"><div class="wrap duo top-aligned">
  <div>${eyebrow(`Step 0${no}`)}<h2 id="${id}-title">${title}</h2>${words}</div>${shown}</div></section>`

const HUD_LINE = '{ "type": "text", "shows": "game.yard.reached", "label": "reached", "where": "top" }'

export const start = (facts: SiteFacts) => `<main>
${pageHead('Quick start', 'From nothing to a game you can change.', `Five steps in a terminal, about five minutes. You need Node 24 or newer. ${PREVIEW_NOTE}`)}
${step(
  'make',
  1,
  'Make it.',
  `<p class="sub">One command makes a little 2D game: walk the white square onto the yellow one, three times.</p>
  ${ticks(['<b>Nothing to sign up for.</b> The packages are on npm.', "<b>It's yours.</b> Plain files in a folder, under the MIT License.", `Using pnpm? <code>${CREATE_PNPM}</code>`, `Using bun? <code>${CREATE_BUN}</code>`])}`,
  term(
    'Terminal',
    [
      `$ ${CREATE}`,
      'Made my-game, a 2D game. To play it:',
      '  cd my-game',
      '  npm install',
      '  npm run dev',
      '',
      '$ cd my-game',
      '$ npm install',
      '$ npm run dev',
    ],
    CREATE,
  ),
)}
${step(
  'play',
  2,
  'Play it, then change a file.',
  `<p class="sub">The game is in your browser. Its level is one small file. Change a number while the game runs and the thing moves.</p>
  ${ticks(['<code>public/config/</code> is how the game is set up.', '<code>public/screens/</code> is what the player sees.', '<code>public/content/</code> is what the game is made of.'])}`,
  panel(
    'public/content/yard.json (excerpt)',
    code(
      ['"objects": [', facts.yard.map((thing) => `  ${yardLine(facts, thing.id)}`).join(',\n'), ']'].join(
        '\n',
      ),
      'json',
    ),
  ),
)}
${step(
  'ask',
  3,
  'Ask your AI for the first change.',
  `<p class="sub">Open the folder in Claude, ChatGPT, or Gemini. <code>AGENTS.md</code> tells it the rules, and ${facts.skills.length} short skills tell it where things go.</p>
  <p class="sub"><b>Try saying</b> "Show how many yellow squares I have reached at the top of the screen."</p>
  ${more('How AI uses it', '/agents/')}`,
  term('What the AI changes', [
    '# public/screens/hud.json: one new line',
    `+ ${HUD_LINE}`,
    '',
    '# messages/en.json: the word players read',
    '+ "reached": "Reached"',
  ]),
)}
${step(
  'check',
  4,
  'Check it before you trust it.',
  `<p class="sub">Run the check after every change. Each problem names the file, the line and a fix. Record a round before a risky change and replay it after.</p>
  ${ticks(['<b>Same inputs, same game.</b> A saved round must end the same way.'])}`,
  term('Terminal', [
    '$ npm run check',
    'All good. The game is ready to play.',
    '',
    '# save a walk to the first yellow square',
    '$ npm run record -- --inputs \'[[80,{"sticks":{"move":[1,0]}}]]\'',
    '',
    '# after a change: does it still end the same?',
    '$ npm run replay',
  ]),
)}
${step(
  'share',
  5,
  'Share a link with friends.',
  `<p class="sub">One command puts the game on a web link you can text to a friend. It uses your GitHub account.</p>
  ${ticks(['Everything in the folder becomes public, so look at what is in it first.', 'Your AI is told to ask you before it runs this.'])}`,
  term('Terminal', ['$ npm run link']),
)}
<section class="band" aria-labelledby="next-title"><div class="wrap">
  <h2 id="next-title">Keep going.</h2>
  <div class="ctas"><a class="button" href="/examples/">${icon('play')} Play demos</a><a class="button line" href="/api/">API reference</a><a class="button line" href="/docs/">Read the guides</a></div>
</div></section>
</main>`
