import { head, linkTo, term } from '../chrome.ts'
import { icon } from '../icons.ts'

const more = (words: string, to: string) => linkTo(to, `${words} ${icon.arrow}`, ' class="more"')
const step = (
  n: string,
  title: string,
  words: string,
  panel: string,
) => `<section class="step"><div class="wrap split rise">
  <div class="text"><p class="step-n">${n}</p><h2>${title}</h2>${words}</div>${panel}</div></section>`

// ---- /start ----
const HUD_LINE = '{ "type": "text", "shows": "game.reached", "label": "reached", "where": "top" }'
export const start = () => `<main>
  ${head('Quick start', 'From nothing to a game you can change.', 'Four steps, about five minutes. You need Node and a terminal. It is a preview, so formats may change.')}
  ${step(
    '1',
    'Make it.',
    `<p class="sub">One command makes a little 2D game: walk the white square onto the yellow one, three times.</p>
    <ul class="points"><li>${icon.check}<span><strong>Nothing to sign up for.</strong> The packages are on npm.</span></li><li>${icon.check}<span><strong>It is yours.</strong> Plain files in a folder, MIT licensed.</span></li></ul>`,
    term(
      'Terminal',
      [
        '$ npm create automata my-game',
        'Made my-game, a 2D game. To play it:',
        '  cd my-game',
        '  npm install',
        '  npm run dev',
        '',
        '$ cd my-game && npm install',
        '$ npm run dev',
      ],
      'Using pnpm? <code>pnpm create automata my-game</code> does the same.',
    ),
  )}
  ${step(
    '2',
    'Play it, then change a file.',
    `<p class="sub">The game is in your browser. Its level is one small file. Change a number, save, and play again.</p>
    <ul class="points"><li>${icon.check}<span><code>public/config/</code> is how the game is set up.</span></li><li>${icon.check}<span><code>public/screens/</code> is what the player sees.</span></li><li>${icon.check}<span><code>public/content/</code> is what the game is made of.</span></li></ul>`,
    term(
      'public/content/level.json',
      [
        '{',
        '  "format": 1,',
        '  "id": "level",',
        '  "kind": "level",',
        '  "goals": [[260, 20], [260, 140], [20, 140]]',
        '}',
      ],
      'Each pair is where the yellow square goes next.',
    ),
  )}
  ${step(
    '3',
    'Ask your agent for the first change.',
    `<p class="sub">Open the folder in your coding agent. <code>AGENTS.md</code> tells it the rules, and four short skills tell it where things go.</p>
    <p class="prompt"><span class="label">Try saying</span>Show how many yellow squares I have reached at the top of the screen.</p>
    ${more('How agents work with Automata', '/agents/')}`,
    term('What the agent changes', [
      '# public/screens/hud.json: one new line',
      HUD_LINE,
      '',
      '# messages/en.json: the word players read',
      '"reached": "Reached"',
    ]),
  )}
  ${step(
    '4',
    'Check it before you trust it.',
    `<p class="sub">Run the check after every change. Each problem names the file, the line and a fix. Record a round before a risky change and replay it after.</p>
    <ul class="points"><li>${icon.check}<span><strong>Same inputs, same game.</strong> A saved round must end the same way.</span></li><li>${icon.check}<span><strong>Share it when you ask.</strong> <code>npm run link</code> puts it on a link, and makes the folder public.</span></li></ul>`,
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
  <section class="closing slim"><div class="wrap"><h2>Keep going.</h2><p>Find a small game that shows the feature you want, or look up a name.</p>
    <div class="actions"><a class="btn" href="/#examples">Play the examples</a>${linkTo('/api/', 'API reference', ' class="btn quiet"')}${linkTo('/docs/', 'Read the docs', ' class="btn quiet"')}</div></div></section>
</main>`
