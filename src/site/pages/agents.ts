import type { SiteFacts } from '../../facts/site-facts.ts'
import { code, panel, tabs } from '../code.ts'
import { type IconName, icon } from '../icons.ts'
import { bandHead, eyebrow, more, startAndPlay, ticks } from '../parts.ts'
import { CHANGE, PREVIEW_NOTE, yardLine } from '../starter.ts'
import { tools } from './tools.ts'

const session = tabs('session', ['An example session', 'The same thing by hand'])
const opening = (
  facts: SiteFacts,
) => `<section class="page-head" aria-labelledby="page-title"><div class="wrap duo">
  <div>
    ${eyebrow('How AI uses it')}
    <h1 id="page-title">Let Claude, ChatGPT, or Gemini play your game <em>before you do.</em></h1>
    <p class="lede">You know the loop. The AI says it's fixed. You run the game and it isn't, so you paste a screenshot and hope. Automata gives the AI its own way to run the game, look at the screen and check for mistakes, which means it usually finds the problem first.</p>
    ${ticks([
      'Works with the AI plan you already pay for',
      'Everything runs on your own computer, with no account to make',
    ])}
    <div class="ctas">${startAndPlay}</div>
  </div>
  <div class="session panel dark tab-root" role="group" aria-label="One change, checked">${session.picks}
    <div class="win-bar">${session.labels}</div>
    <div class="pane pane-1">${code(
      [
        'You: "Move the second coin up a little and make',
        '      sure it still looks good on iPhone."',
        '',
        '# The AI edits one file: public/content/yard.json',
        `- ${yardLine(facts, CHANGE.coin)}`,
        `+ ${yardLine(facts, CHANGE.coin, CHANGE.height)}`,
        '',
        '# Then it checks its own work.',
        ...CHANGE.session,
      ].join('\n'),
    )}</div>
    <div class="pane pane-2">${code(
      [
        '# You can run every check yourself. The words are the same.',
        '$ npm run check',
        'All good. The game is ready to play.',
        '',
        '$ npm run build',
        '$ npm run shot -- --size phone',
        'Saved a picture of the game on a phone as shots/phone-0.png.',
        '',
        '$ npm run replay',
        'All 3 plays end the same as when they were kept.',
      ].join('\n'),
    )}</div>
    <p class="term-foot"><span>runs <b>on your computer</b></span><span>tools <b>${facts.mcpTools.length}</b></span><span>account <b>none</b></span></p>
  </div>
</div></section>`

const steps: [IconName, string, string, string][] = [
  [
    'arrow',
    'It reads the guide',
    "Every new game comes with a short guide written for AI, and Claude, ChatGPT, and Gemini read it before anything else. That's how they know where things go.",
    'AGENTS.md',
  ],
  [
    'arrow',
    'It edits one small file',
    "The level has its own file. So do the controls, and so does each menu, which is why a change to one can't knock over another.",
    `"y": 140  →  "y": ${CHANGE.height}`,
  ],
  [
    'arrow',
    'It checks for mistakes',
    "A built-in check reads every file and says what's wrong in plain words. Spell check, but for a game.",
    'check_game',
  ],
  [
    'turn',
    'It looks at the screen',
    'It takes a picture at phone size. Then it replays your saved test plays to see that they still end the same way.',
    'take_screenshot\nreplay_plays',
  ],
]
const loop = `<section class="band snug" aria-labelledby="loop-title"><div class="wrap">
  ${bandHead('loop-title', 'Step by step', 'What happens after you hit enter.', "It's the same four steps every time, whether you asked for a new enemy or a bigger font.")}
  <ol class="loop">${steps.map(([mark, title, words, shown], at) => `<li><span class="no">0${at + 1} ${icon(mark)}</span><h3>${title}</h3><p>${words}</p><pre class="dark" tabindex="0">${shown}</pre></li>`).join('')}</ol>
  <p class="loop-back">If a check fails, the AI gets the reason and goes back to step 02 before it bothers you.</p>
</div></section>`

const bring = `<section class="band tint" aria-labelledby="any-title"><div class="wrap">
  ${bandHead('any-title', 'Bring your own AI', 'Use the one you already pay for.', "Automata doesn't come with an AI and doesn't charge for one. You need the kind that can edit files and run commands on your computer, and all three big ones have that.")}
  <div class="agents">
    <article class="agent"><h3>Claude</h3><p>Use Claude Code. It picks up the game's guide and its tools when you open the folder.</p></article>
    <article class="agent"><h3>ChatGPT</h3><p>Use Codex, which comes with paid ChatGPT plans. It reads the same guide.</p></article>
    <article class="agent"><h3>Gemini</h3><p>Use Gemini CLI. The starter prompt tells it to read the guide before it changes anything.</p></article>
  </div>
  <p class="fine">Cursor works too.</p>
</div></section>`

const NUMBERS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
function kit(facts: SiteFacts) {
  for (const { command, tool } of tools)
    if (!facts.commands.includes(command) || !facts.mcpTools.includes(tool))
      throw Error(`Unknown tool ${command} / ${tool}`)
  const count = NUMBERS[tools.length] ?? tools.length
  const rows = [
    '# name               what it does',
    ...tools.map(({ tool, plain }) => `  ${tool.padEnd(18)} ${plain}`),
  ]
  return `<section class="band" id="kit" aria-labelledby="kit-title"><div class="wrap">
  ${bandHead(
    'kit-title',
    'In every new game',
    `${count} tools your AI can call.`,
    "You don't set any of this up. The starter writes it into your game folder, and your AI finds it there.",
    more("For engineers: how it's built", '/architecture/#interface'),
  )}
  <div class="kit">
    <div><h3>What they're for</h3>
      <p class="layers-note">Most of them answer one question: did that last change break anything? The AI asks it after every edit, so you don't have to play the whole game again each time.</p>
      <p class="layers-note">The last one puts your game on a public web link. Your AI is told to ask you first.</p>
      <p class="layers-note">The guide also points to ${facts.skills.length} short how-to notes in <code>.agents/skills/</code>, and <code>.mcp.json</code> tells your AI where the tools are. ${PREVIEW_NOTE}</p>
      <p class="layers-note">It can read about this kit too. <a href="/llms.txt"><code>llms.txt</code></a> is a short map of this site, and <a href="/llms-full.txt"><code>llms-full.txt</code></a> has every guide on one page.</p></div>
    ${panel(`The ${String(count).toLowerCase()} tools`, code(rows.join('\n'), 'listing'))}
  </div>
</div></section>`
}

export const agents = (facts: SiteFacts) => `<main>${opening(facts)}${loop}${bring}${kit(facts)}</main>`
