import { code } from '../code.ts'
import { GH, type IconName, icon } from '../icons.ts'
import { bandHead } from '../parts.ts'
import { logos } from './logos.ts'

const row = (mark: IconName, words: string, kind = '', note = '') =>
  `<li${kind && ` class="${kind}"`}>${icon(mark)}${words}${note && `<em>${note}</em>`}</li>`
const slider = (words: string, value: string, percent: number, hot = false) =>
  `<div class="slider${hot ? ' hot' : ''}"><span>${words}</span><b>${value}</b><svg aria-hidden="true"><rect class="rail" y="4.5" width="100%" height="4" rx="2"/><rect class="run" y="4.5" width="${percent}%" height="4" rx="2"/><circle class="knob" cx="${percent}%" cy="6.5" r="6.5"/></svg></div>`

/** A drawing of the app. The coin and its numbers are the 3D starter's, from its public/content/yard.json. */
const app = `<figure class="app panel dark float" aria-label="A design preview of Automata Studio with a coin being moved">
  <div class="app-bar"><b>Automata Studio</b><span class="tag">Studio preview</span><span class="saved">my-game · <i>Saved</i></span></div>
  <div class="app-side">
    <p class="part">IN THE GAME</p>
    <ul class="rows">${row('box', 'yard')}${row('box', 'player', 'in')}${row('box', 'coin', 'in on', 'moved')}${row('box', 'coin-2', 'in')}${row('box', 'coin-3', 'in')}</ul>
    <p class="part">SAVES TO</p>
    <ul class="rows">${row('file', 'yard.json', '', 'changed')}${['controls', 'page', 'hud'].map((name) => row('file', `${name}.json`, 'quiet')).join('')}</ul>
  </div>
  <div class="app-view">
    <canvas data-scene="studio" data-look="modern" role="img" aria-label="The yard with the coin selected and a move handle on it"></canvas>
    <div class="toolbar" aria-hidden="true"><span class="on">${icon('move')}</span><span>${icon('turn')}</span><span>${icon('grow')}</span></div>
    <span class="pill tr">Design preview</span>
    <div class="presets" aria-hidden="true"><span>Vintage</span><span class="on">Modern</span></div>
    <span class="pill br">snap <b>on</b></span>
  </div>
  <div class="app-insp">
    <div class="group"><p class="part">POSITION <span>coin</span></p><div class="xyz"><span><i>x</i>0.33</span><span class="hot"><i>y</i>0.50</span><span><i>z</i>-2.08</span></div></div>
    <div class="group"><p class="part">FEEL <span>Studio preview</span></p>${slider('Walk speed', '4.2', 58)}${slider('Jump height', '1.4', 44, true)}${slider('Camera follow', '0.18', 36)}</div>
    <div class="group"><p class="part">LIGHT <span>Studio preview</span></p>${slider('Brightness', '1.10', 62)}${slider('Bounce', '0.65', 65)}${slider('Fog', '0.12', 18)}</div>
  </div>
  <div class="diff">
    <div class="diff-bar"><span><b>Saved to public/content/yard.json</b></span><span>the same file your AI edits</span><span>1 line changed</span></div>
    ${code(
      [
        '    { "id": "player", "position3D": { "x": -1, "y": 0, "z": 2.17 } },',
        '-   { "id": "coin", "position3D": { "x": 0.33, "y": 0, "z": -2.08 } },',
        '+   { "id": "coin", "position3D": { "x": 0.33, "y": 0.5, "z": -2.08 } },',
      ].join('\n'),
    ).replaceAll('\n', '')}
  </div>
</figure>`

const jobs: [string, string][] = [
  [
    'Put things where they go',
    'Drag the coin up a little and let go. Studio writes the new spot into the level file for you.',
  ],
  [
    'Get the feel right',
    'Slide the jump height up and down while the game is running. Stop when it feels good.',
  ],
  ['Set the mood', 'Turn the light down or add a little fog and see it change right away.'],
]
const yes = icon('check')
const matrix: [string, string, string][] = [
  ['Make and finish a game', `${yes}<b>Yes</b>, all of it`, 'Uses the free kit underneath'],
  ['Move things around', `${yes}<b>Ask your AI</b>, or change a number`, `${yes}<b>Drag</b> with the mouse`],
  [
    'Tune jumping and speed',
    `${yes}<b>Ask your AI</b>, or change a number`,
    `${yes}<b>Sliders</b> while you play`,
  ],
  ['Lighting and art style', `${yes}<b>Two styles</b> included`, `${yes}<b>Adjust by eye</b>`],
  ['Where your game is saved', '<b>A folder on your computer</b>', '<b>That same folder</b>'],
  ['If you stop using it', "It's yours to keep", '<b>The game keeps running</b>'],
  ['Price', '<b>Free</b>, for any game', "<b>Paid</b>. We'll share the price with the beta."],
]

/**
 * The list has no sign-up address, and the Privacy page says no sign-ups are taken. So the field is switched off by the
 * page itself, the form has nowhere to send, and the words say so.
 */
const waitlist = `<section class="band" id="waitlist" aria-labelledby="waitlist-title"><div class="wrap"><div class="later dark">
  <div><h2 id="waitlist-title">The Studio waitlist opens later.</h2><p>Studio is still being built. When the list opens, you'll leave your email here and we'll write once, when the beta opens.</p></div>
  <div>
    <form><fieldset disabled aria-describedby="waitlist-note"><input type="email" aria-label="Your email" placeholder="you@example.com" autocomplete="off" /><button class="button" type="submit">Not open yet</button></fieldset></form>
    <p class="note-line" id="waitlist-note">This form is switched off, so nothing is sent or saved. The free kit stays free either way.</p>
    <p class="note-line"><a href="${GH}/AutomataFramework">Follow the work on GitHub</a></p>
  </div>
</div></div></section>`

export const studio = () => `<main>
<section class="page-head" aria-labelledby="page-title"><div class="wrap row">
  <div>
    <div class="badges"><span class="tag solid">Automata Studio</span><span class="tag dot">Coming soon</span><span class="tag">Waitlist opens later</span></div>
    <h1 id="page-title">Drag objects and tweak lighting <em>by eye.</em></h1>
    <p class="lede">Typing "a little to the left" for the tenth time gets old. Studio is a desktop app we're building for that fiddly part. You grab a thing with the mouse and put it where it belongs. It saves to the same files Claude, ChatGPT, and Gemini edit, so you can go back to typing whenever you like.</p>
  </div>
  <div class="ctas"><a class="button" href="#waitlist">About the waitlist ${icon('arrow')}</a><a class="button line" href="#matrix">Free kit vs Studio</a></div>
</div></section>
<section aria-label="Studio preview"><div class="wrap">${app}
  <p class="app-note">This is a design preview. Studio isn't out yet. The four files in the sidebar are real files in the 3D starter. The feel and light sliders are planned.</p>
</div></section>
${logos('Studios trying Automata Studio', 'studio-logos')}
<section class="band" aria-labelledby="what-title"><div class="wrap">
  ${bandHead('what-title', 'What Studio is for', 'Some jobs are faster with a mouse.', `Your AI is good at building things. It's slow at "no, a tiny bit higher." That's the gap Studio fills.`)}
  <div class="trio">${jobs.map(([title, words], at) => `<article><span class="no">0${at + 1}</span><h3>${title}</h3><p>${words}</p></article>`).join('')}</div>
</div></section>
<section class="band tint" id="matrix" aria-labelledby="matrix-title"><div class="wrap">
  ${bandHead('matrix-title', 'Free kit vs Studio', 'You can stop using Studio anytime.', 'Your game never depends on it. If you cancel, the game and every file in it stay on your computer and keep running.')}
  <div class="tile"><table class="matrix">
    <thead><tr><th scope="col"><span class="tag">What you want</span></th><th scope="col">The free kit<small>MIT · free</small></th><th scope="col" class="studio">Automata Studio<small>Paid · optional · coming soon</small></th></tr></thead>
    <tbody>${matrix.map(([want, kit, paid]) => `<tr><th scope="row">${want}</th><td>${kit}</td><td class="studio">${paid}</td></tr>`).join('')}</tbody>
  </table></div>
</div></section>
${waitlist}
</main>`
