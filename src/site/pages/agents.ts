import type { SiteFacts } from '../../facts/site-facts.ts'
import { head, term } from '../chrome.ts'
import { escapeText, icon } from '../icons.ts'

const tools = [
  ['check', 'check_game', 'After each change, find mistakes and see how to fix them.'],
  ['play', 'play_game', 'Try inputs without a screen and see where the rules take the player.'],
  ['record', 'record_play', 'Before changing rules, save a play.'],
  ['replay', 'replay_plays', 'After a change, see which saved plays now end differently.'],
  ['content', 'list_content', 'Before writing a file, look up each file, its kind and its shape.'],
  ['shot', 'take_screenshot', 'After a build, save a picture of the game.'],
  ['smooth', 'check_smoothness', 'After a build, measure frames.'],
  ['link', 'make_link', 'Only on request. Everything in the folder becomes public.'],
] as const
export function agents(facts: SiteFacts) {
  return `<main>
  ${head('Agents and skills', 'Your agent already knows the way.', 'A new game comes with rules for your coding agent, four short skills, and tools it can run to check its own work.')}
  <section class="step"><div class="wrap split rise">
    <div class="text"><p class="kicker label">In every new game</p><h2>${facts.skills.length} skills, one for each kind of question.</h2>
      <p class="sub"><code>AGENTS.md</code> is yours to edit. It points to the skills, and the skills belong to the toolkit, so an update can improve them.</p>
      <p class="more"><a href="/start/">Make a game and try it ${icon.arrow}</a></p></div>
    <div class="panel"><ul class="gets skills">
      <li class="head"><span class="label">.agents/skills/</span></li>
      ${facts.skills.map(({ name, use }) => `<li><code>${escapeText(name)}</code><span>${escapeText(use)}</span></li>`).join('')}
    </ul></div>
  </div></section>
  <section class="step"><div class="wrap">
    <p class="kicker label">Tools</p><h2>It can check its own work.</h2>
    <p class="sub wide">Each tool is a command in the game’s folder, and an MCP tool the agent can call. The starter’s <code>.mcp.json</code> sets that up.</p>
    <div class="panel scroll" tabindex="0"><table class="tools-table">
      <thead><tr><th scope="col">Command</th><th scope="col">MCP tool</th><th scope="col">When to use it</th></tr></thead>
      <tbody>${tools
        .map(([command, tool, line]) => {
          if (!facts.commands.includes(command) || !facts.mcpTools.includes(tool))
            throw Error(`Unknown tool ${command} / ${tool}`)
          return `<tr><th scope="row"><code>npm run ${command}</code></th><td><code>${tool}</code></td><td>${line}</td></tr>`
        })
        .join('')}</tbody>
    </table></div>
  </div></section>
  <section class="step"><div class="wrap split rise">
    <div class="text"><p class="kicker label">Guardrails</p><h2>What <code>automata check</code> catches.</h2>
      <ul class="points">
        <li>${icon.check}<span><strong>A file in the wrong folder,</strong> and where it goes.</span></li>
        <li>${icon.check}<span><strong>A file that does not fit its kind,</strong> with the line.</span></li>
        <li>${icon.check}<span><strong>A word missing</strong> from one language.</span></li>
        <li>${icon.check}<span><strong>A rule that names</strong> a door, item or goal that is not there.</span></li>
        <li>${icon.check}<span><strong>An extension used</strong> but not listed.</span></li>
      </ul></div>
    ${term('Terminal', ['$ npm run check', 'All good. The game is ready to play.', '', '# put the toolkit’s skills back', '$ npm run check -- --fix', '', '# try a move without a screen', `$ npm run play -- --inputs '[[80,{"sticks":{"move":[1,0]}}]]'`], 'Each problem names the file, the line and a fix.')}
  </div></section>
  <section class="step"><div class="wrap">
    <p class="kicker label">For any agent</p><h2>Two files to read first.</h2>
    <div class="cards two">
      <a class="card" href="/llms.txt"><code>/llms.txt</code><span>A short map of this site: the guides, the reference and the examples.</span><b>Open it ${icon.arrow}</b></a>
      <a class="card" href="/llms-full.txt"><code>/llms-full.txt</code><span>The guides and the reference as one plain page.</span><b>Open it ${icon.arrow}</b></a>
    </div>
  </div></section>
</main>
`
}
