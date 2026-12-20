import { examplesBlock } from '../examples/block.ts'
import { EXAMPLES } from '../examples/list.ts'
import { CLAIMS } from '../facts/claims.ts'
import type { SiteFacts } from '../facts/site-facts.ts'
import { linkTo } from './chrome.ts'
import { escapeText, GH, icon } from './icons.ts'

const LANGUAGES: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  pt: 'Portuguese',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
}

function files(facts: SiteFacts) {
  const panes = Object.entries(facts.shownFiles).map(([path, source]) => {
    const id = path.endsWith('hud.json') ? 'hud' : 'rules'
    const notes: Record<number, string> =
      id === 'hud'
        ? { 1: 'A counter', 2: 'What it shows', 4: 'Where it sits' }
        : { 2: 'When you press Use', 5: 'Runs once', 7: 'Needs the key' }
    const rows =
      source
        .trim()
        .split('\n')
        .slice(0, 8)
        .map(
          (line, index) =>
            `<div class="r"><code>${escapeText(line)}</code>${notes[index] ? `<i></i><b>${notes[index]}</b>` : ''}</div>`,
        )
        .join('') + (id === 'rules' ? '<div class="r"><span class="q">…</span></div>' : '')
    return `<div class="pane p-${id}"><p class="panel-head">${path}</p>
 <div class="code" tabindex="0" role="region" aria-label="The file ${id}.json">${rows}</div>
 <p class="panel-foot">Part of the file is shown here. <a href="${GH}/AutomataFrameworkExamples/blob/${facts.sources.examples}/${path}">Read the whole file</a></p></div>`
  })
  return `<div class="panel files"><input type="radio" name="file" id="f-hud" checked /><input type="radio" name="file" id="f-rules" />
 <div class="tabs" role="group" aria-label="Pick a file"><label for="f-hud">hud.json</label><label for="f-rules">rules.json</label></div>${panes.join('')}</div>`
}
const get = (words: string, example?: string) =>
  `<li><span>${words}</span>${example ? `<a href="/examples/${EXAMPLES.find((one) => one.name === example)?.slug}/">${example} ${icon.arrow}</a>` : '<span class="soon-tag">Soon</span>'}</li>`
const gets = `<div class="panel"><ul class="gets">
  <li class="head"><span class="label">In every game</span><span class="label">Play it</span></li>
  ${get('Saves you can come back to', 'Save and come back')}${get('Menus, pause and settings', 'The page around the game')}${get('Easier controls, colours and letters', 'Settings for everyone')}
  ${get('Six languages', 'Say hello')}${get('Touch, gamepad, keys and mouse', 'Move with anything')}${get('Four on one screen, or online with rollback', 'Play together')}
  <li class="head"><span class="label">Extensions a game opts into</span><span class="label">Example</span></li>
  ${get('Health, checkpoints and doors')}${get('Items, skills, shops and crafting')}${get('Maps and travel')}${get('A HUD that shows and hides by rule')}
</ul></div>`

const same = `<td class="same">${icon.check}Same ending</td>`
const checks = (facts: SiteFacts) => `<div class="panel">
  <p class="panel-head">Recorded play, replayed and compared</p>
  <table class="checks">
    <thead><tr><th scope="col">Where it runs</th><th scope="col" class="when">When</th><th scope="col">How it ends</th></tr></thead>
    <tbody>
      ${facts.frameworkEngines.map((name) => `<tr><th scope="row">${name}</th><td class="when">Every change to the toolkit</td>${same}</tr>`).join('')}
      <tr><th scope="row">Firefox</th><td class="when">Every example on this site</td>${same}</tr>
    </tbody>
  </table>
  <p class="panel-foot">Record a round of your own: <a href="/examples/record-and-replay/">Record and replay</a></p>
</div>`

const claimCards = () =>
  CLAIMS.map(
    (claim, at) =>
      `<li class="claim"><span class="n">${String(at + 1).padStart(2, '0')}</span><h3>${claim.title}</h3><p>${claim.line}</p>${claim.state === 'works' ? `<span class="stamp works" data-proof="${claim.proof}">${icon.check}<span>Works today</span></span>` : '<span class="stamp building">Being built</span>'}</li>`,
  ).join('')

const numbers = (facts: SiteFacts) => `<div class="band"><dl class="numbers wrap">
    <div><dt>${facts.liveSlugs.length} examples</dt><dd>you can play in this page today.${facts.upcoming.length ? ` ${facts.upcoming.length} more are being built.` : ''}</dd></div>
    <div><dt>${facts.languages.length} languages</dt><dd>built in: ${facts.languages
      .map((code) => LANGUAGES[code])
      .join(', ')
      .replace(/, ([^,]+)$/, ' and $1')}</dd></div>
    <div><dt>${facts.frameworkEngines.length + 1} places</dt><dd>${facts.frameworkEngines.join(', ').replace(/, ([^,]+)$/, ' and $1')} check the toolkit. Firefox checks the examples here too.</dd></div>
    <div><dt>MIT</dt><dd>licensed and free to use</dd></div>
  </dl></div>`

const startLine = '<code class="cmd">npm create automata my-game</code>'

export const home = (facts: SiteFacts) => `<main>
  <section class="intro">
    <div class="wrap heads">
      <div>
        <a class="tag" href="#today"><b>Being built</b><span>See what works today</span>${icon.arrow}</a>
        <h1>Finish the game your agent started.</h1>
      </div>
      <div>
        <p class="lede"><span class="long">A toolkit for web games, with saves, menus, settings and controls built in. 2D works today and 3D is planned. </span>Play what it does, right here.</p>
        <div class="actions"><a class="btn small" href="/start/">Quick start</a><a class="btn quiet small" href="${GH}/">${icon.github}Follow on GitHub</a></div>
      </div>
    </div>
    <div class="wrap">${examplesBlock(facts.liveSlugs[0] ?? '', 2, facts.upcoming)}</div>
  </section>

  ${numbers(facts)}

  <section class="part" id="files"><div class="wrap split">
    <div class="text">
      <p class="kicker label">Built for agents</p>
      <h2>A whole screen is one small file.</h2>
      <p class="sub">A game is small files with plain names. Your agent finds the right one, changes it, and the game changes.</p>
      <ul class="points">
        <li>${icon.check}<span><strong>You can read it.</strong> This file puts a key counter at the top left.</span></li>
        <li>${icon.check}<span><strong>Nothing is hidden.</strong> What is in the file is what the game plays.</span></li>
        <li>${icon.check}<span><strong>A mistake names its line.</strong> The check says which file, which line and how to fix it.</span></li>
      </ul>
      ${linkTo('/agents/', 'How an agent works with it', ' class="more"')}
    </div>
    ${files(facts)}
  </div></section>

  <section class="part" id="built-in"><div class="wrap split flip rise">
    <div class="text">
      <p class="kicker label">Built in</p>
      <h2>The part after the demo comes built in.</h2>
      <p class="sub">Every game starts with the page players expect around it. Bigger pieces are extensions, and a game only gets the ones it names.</p>
      <p class="more"><a href="#today">See what is still being built</a></p>
    </div>
    ${gets}
  </div></section>

  <section class="part" id="checks"><div class="wrap split">
    <div class="text">
      <p class="kicker label">Checks</p>
      <h2>Your agent can’t quietly break your game.</h2>
      <p class="sub">Play is recorded as the buttons pressed. Every change to the toolkit replays those recordings in Node, Chromium and WebKit, and each must end the same. Firefox plays every example on this site too. If a change breaks something, it does not pass.</p>
      ${linkTo('/proof/', 'See the proof behind each claim', ' class="more"')}
    </div>
    ${checks(facts)}
  </div></section>

  <section class="part" id="today"><div class="wrap">
    <p class="kicker label">Where it stands</p>
    <h2>What works today, and what is still being built.</h2>
    <ul class="claims">${claimCards()}</ul>
    ${linkTo('/proof/', 'Each “Works today” names a proof. Read them', ' class="more"')}
  </div></section>

  <section class="closing"><div class="wrap">
    <h2>Want to make your own game with it?</h2>
    <p>One command makes a small game you can play and change. It is a preview, so formats may change.</p>
    <p class="cmd-line">${startLine}</p>
    <div class="actions"><a class="btn" href="/start/">Quick start</a><a class="btn quiet" href="${GH}/">${icon.github}Follow on GitHub</a></div>
  </div></section>
</main>`

export const example = (
  facts: SiteFacts,
  slug: string,
) => `<main data-example="${slug}" class="example-page${slug.startsWith('play-') ? ' multiplayer' : ''}">
  <div class="wrap">${examplesBlock(slug, 1, facts.upcoming)}</div>
  <section class="closing slim"><div class="wrap">
    <h2>Want to make one like this?</h2>
    <p>One command makes a small game you can play and change. It is a preview, so formats may change.</p>
    <p class="cmd-line">${startLine}</p>
    <div class="actions"><a class="btn" href="/start/">Quick start</a><a class="btn quiet" href="/#today">What works today</a></div>
  </div></section>
</main>`
