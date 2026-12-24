import { EXAMPLES } from '../../examples/list.ts'
import type { SiteFacts } from '../../facts/site-facts.ts'
import { code, commandText, copyButton, tabs } from '../code.ts'
import { type IconName, icon } from '../icons.ts'
import { bandHead, eyebrow, more, startAndPlay, ticks } from '../parts.ts'
import { CHANGE, CREATE, FIRST_PROMPT, PREVIEW_NOTE, yardLine } from '../starter.ts'
import { demoCard } from './examples.ts'
import { logos } from './logos.ts'

const ask = tabs('start-with', ['<span class="opt">Paste into</span>Claude, ChatGPT, or Gemini', 'Terminal'])

const hero = `<section class="hero" aria-labelledby="hero-title"><div class="wrap hero-in">
  <div class="hero-copy">
    <div class="badges"><span class="tag solid">Free &amp; MIT</span><span class="tag dot">2D &amp; 3D Web Games</span><span class="tag">Preview</span></div>
    <h1 id="hero-title">Make a browser game with AI and <em>actually finish it.</em></h1>
    <p class="lede">Automata is a free game kit for Claude, ChatGPT, and Gemini. Menus, saves, lighting, 3D characters and phone controls come with it.<span class="extra"> Each part lives in its own file, so a new edit stops wrecking the old ones. Your AI can also run the game and take screenshots, which is how it catches its own bugs.</span></p>
    <div class="ask tab-root" role="group" aria-label="Two ways to start">${ask.picks}
      <div class="ask-tabs">${ask.labels}</div>
      <div class="ask-pane pane pane-1"><p>${commandText(FIRST_PROMPT)}</p>${copyButton(FIRST_PROMPT, 'Copy', 'button small', 'Copy the prompt')}</div>
      <div class="ask-pane pane pane-2"><code>${commandText(CREATE)}</code>${copyButton(CREATE, 'Copy', 'button small', 'Copy the command')}</div>
    </div>
    <div class="ctas">${startAndPlay}</div>
    <p class="fine">Free under MIT. Uses your own Claude, ChatGPT, Gemini, or Cursor plan. Needs Node 24+. The command makes the 2D starter. The 3D one reaches npm next.</p>
  </div>
  <figure class="stage" data-stage>
    <div class="stage-view float">
      <canvas data-scene="starter3d" data-look="modern" data-orbit role="img" aria-label="A small 3D character walks toward a gold cube in a yard"></canvas>
      <span class="pill tl"><span class="opt">Interactive preview</span><span class="phone">Preview</span></span>
      <div hidden class="seg" data-look-toggle role="group" aria-label="Art style">
        <button hidden type="button" data-look="vintage" aria-pressed="false">Vintage</button><button hidden type="button" data-look="modern" aria-pressed="true">Modern</button>
      </div>
      <span hidden class="pill bl" data-turn-hint>${icon('hand')}Drag to look around</span>
      <span class="pill br">style <b data-look-name>modern</b></span>
    </div>
    <figcaption class="stage-foot">
      <span><b>The 3D starter game</b></span>
      <span class="stage-note">Preview art for now (playable embed at launch)</span>
      <a href="/examples/">Play today's demos →</a>
    </figcaption>
  </figure>
</div></section>`

const gets: [IconName, string, string][] = [
  [
    'book',
    'Ready for Claude, ChatGPT &amp; Gemini',
    'A new game comes with a guide your AI reads first, so it knows where things go before it touches a single file.',
  ],
  [
    'check',
    'Your AI tests the game itself',
    'It can play a round and take a screenshot at phone size. A built-in check tells it what broke.',
  ],
  [
    'hand',
    'Runs on phones, laptops &amp; controllers',
    'Players just open a web link. Touch controls and gamepads already work.',
  ],
  [
    'scale',
    'Free and open source',
    "No new subscription. It runs on whichever AI plan you're already paying for.",
  ],
]
const strip = `<section class="proof" aria-label="What you get"><ul>${gets
  .map(([mark, title, words]) => `<li><h2>${icon(mark)}${title}</h2><p>${words}</p></li>`)
  .join('')}</ul></section>`

const versus = `<section class="band tint" aria-labelledby="versus-title"><div class="wrap">
  ${bandHead(
    'versus-title',
    'Why games stall',
    'What usually goes wrong by day three.',
    'Ask Claude, ChatGPT, or Gemini for a game and you tend to get one giant file. It runs. Then you ask for a second feature and the trouble starts.',
  )}
  <div class="split">
    <article class="tile dim"><header><h3>One giant file</h3><span class="tag">The usual way</span></header>
      <p class="sub">Plain browser game code, all of it in one place.</p>
      ${ticks(
        [
          'You ask for a double jump and the pause menu stops working, because everything is tangled together.',
          "The AI can't see the screen. You paste screenshot after screenshot and it guesses.",
          'Your world is colored cubes on a gray floor.',
          'It plays fine with a keyboard and falls apart on a phone.',
        ],
        'close',
      )}</article>
    <article class="tile"><header><h3>With Automata</h3><span class="tag solid">Free &amp; MIT</span></header>
      <p class="sub">The same AI, working inside a game that's already organized.</p>
      ${ticks([
        'The menu, the rules and the level are separate files, so when your AI changes one of them the others are left alone.',
        'The AI runs the game and takes its own screenshots, so it sees what you see.',
        'No gray cubes. The 3D starter has a lit room, a 3D character and two art styles, and it reaches npm next.',
        'Touch controls are already there, and so is a layout that fits a phone screen.',
      ])}</article>
  </div>
</div></section>`

/** The yard from above, drawn from the starter's own file, with the second coin moved up. */
function plan(facts: SiteFacts) {
  const things = facts.yard.map((thing) => {
    const { x, y } = thing.position2D
    const moved = thing.id === CHANGE.coin
    const kind = thing.id === 'player' ? 'player' : 'coin'
    const at = moved ? CHANGE.height : y
    const words = `<text class="name" x="${x < 160 ? x + 24 : x - 8}" y="${at + 12}"${x < 160 ? '' : ' text-anchor="end"'}>${thing.id}</text>`
    return `${moved ? `<rect class="was" x="${x}" y="${y}" width="16" height="16"/><path class="up" d="M${x + 8} ${y - 3}v-8m-4 4 4-5 4 5"/><text x="${x - 8}" y="${y + 12}" text-anchor="end">was here</text>` : ''}<rect class="${kind}${moved ? ' moved' : ''}" x="${x}" y="${at}" width="16" height="16"/>${words}`
  })
  const grid = Array.from({ length: 15 }, (_, at) => `M${(at + 1) * 20} 0v180`).join('')
  return `<svg class="plot" viewBox="0 0 320 180" role="img" aria-label="The level from above. The second coin now sits higher than before.">
    <path class="grid" d="${grid}M0 20h320M0 40h320M0 60h320M0 80h320M0 100h320M0 120h320M0 140h320M0 160h320"/>${things.join('')}</svg>`
}

const steps = tabs('one-request', ['Your prompt', 'The file edit', 'What the AI checks'])
const request = (facts: SiteFacts) => `<section class="band" aria-labelledby="demo-title"><div class="wrap">
  ${bandHead(
    'demo-title',
    'One request, start to finish',
    "Here's what asking for a change looks like.",
    'You type one sentence. Your AI edits one small file, then runs the game to make sure nothing else broke.',
    more('How AI uses it', '/agents/'),
  )}
  <div class="switcher tab-root" role="group" aria-label="One request in three steps">${steps.picks}
    <div class="panel dark">
      <div class="win-bar">${steps.labels}</div>
      <div class="chat pane pane-1">
        <p class="who">You</p><p class="say you">"${CHANGE.ask}"</p>
        <p class="who">Claude, ChatGPT, or Gemini</p><p class="say">On it. I'll move the coin in the level file, run the check, and take a picture at phone size so we can both see it.</p>
      </div>
      <div class="pane pane-2">${code(
        [
          '# public/content/yard.json',
          `  ${yardLine(facts, 'coin')},`,
          `- ${yardLine(facts, CHANGE.coin)},`,
          `+ ${yardLine(facts, CHANGE.coin, CHANGE.height)},`,
          `  ${yardLine(facts, 'coin-3')}`,
        ].join('\n'),
      )}</div>
      <div class="pane pane-3">${code(CHANGE.session.join('\n'))}</div>
    </div>
    <div>
      <figure class="out pane pane-1"><div class="out-bar"><span><b>Step 1</b> · you ask</span><span>plain words</span></div>
        <div class="stage-view"><canvas data-scene="starter2d" role="img" aria-label="The 2D starter game: a white square heads for a yellow one"></canvas></div>
        <p class="cap">Plain words are enough. You never have to know which file the coin lives in.</p></figure>
      <figure class="out pane pane-2"><div class="out-bar"><span><b>Step 2</b> · one line changes</span><span>the level, from above</span></div>${plan(facts)}
        <p class="cap">One line changed in one file. The menu, the saves and the controls were never opened, so they can't break.</p></figure>
      <figure class="out pane pane-3"><div class="out-bar"><span><b>Step 3</b> · it checks its own work</span><span>on your computer</span></div>
        ${ticks([
          "<code>check_game</code> reads every file and lists anything that's wrong.",
          '<code>take_screenshot</code> saves a picture of the game at phone size.',
          '<code>replay_plays</code> runs your saved test plays again to see if they still end the same way.',
        ])}
        <p class="cap">Only then does it report back: "All good. The game is ready to play."</p></figure>
    </div>
  </div>
</div></section>`

interface Pillar {
  title: string
  brief: string
  words: string
  link: string
  to: string
  in3D?: true
}
const SAMPLES = 'https://github.com/AutomataFramework/AutomataFramework/tree/main/packages/examples-3d'
const pillars: Pillar[] = [
  {
    title: 'Menus and saves',
    brief: 'Title screen, pause, settings, save slots.',
    words:
      'A title screen, a pause menu, settings and save slots are in every new game. You change the words and the colors.',
    link: 'Try the menus',
    to: '/examples/page-around-the-game/',
  },
  {
    title: 'Controls for any screen',
    brief: 'Touch, keyboard and gamepad.',
    words:
      "Touch sticks show up on a phone, and keys or a gamepad work on a laptop. It's all one short file.",
    link: 'Play on your phone',
    to: '/examples/move-with-anything/',
  },
  {
    title: '3D characters',
    brief: 'Made from a recipe file.',
    words:
      'The 3D starter comes with a character that you restyle through a recipe file, which means you can get going without an artist.',
    link: 'See the files',
    to: SAMPLES,
    in3D: true,
  },
  {
    title: 'Lighting and two art styles',
    brief: 'Vintage and Modern, one key apart.',
    words:
      'Every 3D game ships with a Vintage and a Modern style. Press L while you play to flip between them.',
    link: "See how it's lit",
    to: '/architecture/#decisions',
    in3D: true,
  },
  {
    title: 'Rooms and worlds',
    brief: 'Build a level from a floor plan.',
    words:
      'A level is a floor plan in a text file. Change the plan, run one command, and the walls and floor are rebuilt.',
    link: 'See the files',
    to: SAMPLES,
    in3D: true,
  },
  {
    title: 'A link you can share',
    brief: 'Build it, then send a link.',
    words: 'One command builds the game. Another puts it on a web link you can text to a friend.',
    link: 'Share a game',
    to: '/start/#share',
  },
]
const kit = `<section class="band tint" aria-labelledby="pillars-title"><div class="wrap">
  ${bandHead(
    'pillars-title',
    'Already in the kit',
    'The boring parts are done.',
    'These are the things that eat a whole weekend when you start from an empty file. The kit already has every one of them before you type your first request.',
    more("How it's built", '/architecture/'),
  )}
  <div class="pillars">${pillars
    .map(
      ({ title, brief, words, link, to, in3D }, at) => `<a class="pillar" href="${to}">
    <span class="no">0${at + 1} <span>${in3D ? '3D, on npm next' : 'included'}</span></span>
    <h3>${title}</h3><span class="brief">${brief}${in3D ? ' 3D, on npm next' : ''}</span><p>${words}</p>
    <span class="more"><span>${link}</span>${icon('arrow')}</span></a>`,
    )
    .join('')}</div>
</div></section>`

const PICKED = ['page-around-the-game', 'move-with-anything', 'record-and-replay', 'play-together']
const demos = (facts: SiteFacts) => `<section class="band" aria-labelledby="examples-title"><div class="wrap">
  ${bandHead(
    'examples-title',
    'Play Demos',
    'Try one before you install anything.',
    'Each demo is a tiny game that shows one idea. If you like it, copy its remix prompt and hand it to your AI.',
    more(`All ${facts.liveSlugs.length} demos`, '/examples/'),
  )}
  <div class="cards">${EXAMPLES.filter(({ slug }) => PICKED.includes(slug))
    .map((one) => demoCard(one, false))
    .join('')}</div>
</div></section>`

const both = '<i>Claude, ChatGPT, Gemini</i> · <i>Studio</i>'
const files: [string, string, string][] = [
  ['public/content/', 'yard.json', both],
  ['public/config/', 'controls.json', both],
  ['public/screens/', 'menu.json', '<i>Claude, ChatGPT, Gemini</i>'],
  ['src/', 'game.ts', '<i>Claude, ChatGPT, Gemini</i>'],
]
const studio = `<section class="band tint" aria-labelledby="studio-title"><div class="wrap shared">
  <div>
    <div class="badges"><span class="tag solid">Automata Studio</span><span class="tag dot">Coming soon</span></div>
    <h2 id="studio-title">For when you'd rather drag than type.</h2>
    <p>Typing "a bit more to the left" for the tenth time gets old. Studio is a desktop app we're building where you grab things with the mouse and tweak the lighting by eye. It saves to the same files Claude, ChatGPT, and Gemini edit, so you can switch back and forth. It will be a paid extra, and the free kit never needs it.</p>
    <div class="ctas"><a class="button line" href="/studio/">See Studio ${icon('arrow')}</a></div>
  </div>
  <div class="dark"><ul class="tree" aria-label="Who edits each file in your game folder">
    <li class="root"><span class="path"><b>my-game/</b></span><span>a folder on your computer</span></li>
    ${files.map(([folder, name, who]) => `<li><span class="path">${folder}<b>${name}</b></span><span>${who}</span></li>`).join('')}
  </ul></div>
</div></section>`

const steps3: [string, string, string][] = [
  [
    'Paste the prompt',
    'Copy the prompt from the top of this page into Claude, ChatGPT, or Gemini. It runs this for you.',
    CREATE,
  ],
  [
    'Play it',
    'Your AI starts the game and gives you a link. Open it in your browser and walk around.',
    'npm run dev',
  ],
  [
    'Ask for changes',
    "Say what you want next. Your AI runs this check before it tells you it's done.",
    'npm run check',
  ],
]
const begin = `<section class="band" aria-labelledby="start-title"><div class="wrap">
  <div class="head"><div>${eyebrow('Get started')}<h2 id="start-title">From zero to a playable game.</h2></div></div>
  <ol class="steps">${steps3.map(([title, words, command]) => `<li><h3>${title}</h3><p>${words}</p><pre class="dark" tabindex="0">${commandText(command)}</pre></li>`).join('')}</ol>
  <div class="close-cta">${startAndPlay}<p>${PREVIEW_NOTE}</p></div>
</div></section>`

export const home = (facts: SiteFacts) =>
  `<main>${hero}${strip}${logos('Studios making games with Automata', 'studio-logos')}${versus}${request(facts)}${kit}${demos(facts)}${studio}${begin}</main>`
