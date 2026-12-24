import { icon } from '../icons.ts'
import { bandHead } from '../parts.ts'
import { filterPill } from './examples.ts'
import { logos } from './logos.ts'

const slots: { tag: string; kinds: string[]; made: '2D' | '3D' }[] = [
  { tag: '3D', kinds: ['3d', 'phone'], made: '3D' },
  { tag: '2D', kinds: ['2d', 'phone'], made: '2D' },
  { tag: 'Multiplayer', kinds: ['3d', 'multiplayer'], made: '3D' },
  { tag: '2D', kinds: ['2d'], made: '2D' },
  { tag: 'Phone-friendly', kinds: ['3d', 'phone'], made: '3D' },
  { tag: '3D', kinds: ['3d'], made: '3D' },
]
const kinds: [string, string][] = [
  ['3d', '3D'],
  ['2d', '2D'],
  ['multiplayer', 'Multiplayer'],
  ['phone', 'Phone-friendly'],
]
const play = (size = '') => `<span class="button waiting${size}">${icon('play')}Play in browser</span>`

const cards = slots.map(({ tag, kinds, made }, at) => {
  const name = `Game Slot 0${at + 1}`
  return `<article class="card" data-kinds="${kinds.join(' ')}">
  <span class="thumb blank"><span class="place">${name}</span><span class="pill tl">${tag} · placeholder</span></span>
  <div class="card-body"><h3>${name}</h3><p class="by">by Creator Name</p><p>One or two lines from the creator about what you do in the game.</p>
    <div class="card-actions">${play(' small')}<span class="built">Built with Automata ${made}</span></div></div></article>`
})

/** Hidden from the menus, search and the text files until there are real games. Nothing on it can be played or sent. */
export const showcase = () => `<main>
<section class="page-head" aria-labelledby="page-title"><div class="wrap row">
  <div>
    <div class="badges"><span class="tag dot">Showcase preview · hidden until populated</span></div>
    <h1 id="page-title">Games people made with Automata.</h1>
    <p class="lede">Nobody's game is on this page yet. What you see below is a placeholder layout, here so we can agree on how it should look before there's anything real to put in it. It stays out of the menu until then.</p>
  </div>
  <div class="ctas"><a class="button" href="#submit">Submit your game ${icon('arrow')}</a></div>
</div></section>
${logos('Studios making games with Automata', undefined, 'Placeholder slots. No studio has signed on yet. This same strip drops into Home and Studio once real teams do.')}
<section class="band snug" aria-labelledby="feature-title"><div class="wrap"><article class="feature">
  <span class="thumb blank"><span class="place">Featured game slot · screenshot or video goes here</span><span class="pill tl">Featured · placeholder</span></span>
  <div class="feature-body"><span class="built">Built with Automata 3D</span><h2 id="feature-title">Featured Showcase Game</h2><p class="by">by Creator Name</p>
    <p>A few sentences about the game go here, written by the person who made it. Mostly what you do in it and why that's fun.</p>${play()}</div>
</article></div></section>
<div class="filters"><div class="wrap"><div class="pills" role="group" aria-label="Filter the games">${filterPill('game', 'all', 'All', slots.length, true)}${kinds.map(([kind, words]) => filterPill('game', kind, words, slots.filter((slot) => slot.kinds.includes(kind)).length)).join('')}</div></div></div>
<section class="gallery" aria-labelledby="grid-title"><div class="wrap">
  ${bandHead('grid-title', 'Community games', 'Community Games Grid', 'Six empty slots that show how a game will be listed. The counts on the filters are slot counts, and no real game is behind any of them.')}
  <div class="cards three">${cards.join('')}</div>
</div></section>
<section class="band after" id="submit" aria-labelledby="submit-title"><div class="wrap"><div class="later dark">
  <div><h2 id="submit-title">Submit your game.</h2><p>Made something with Automata? Soon you'll be able to send us a link people can play in a browser. It doesn't have to be finished or fancy. If it runs and it's yours, we'd like to see it and maybe feature it here.</p></div>
  <div><form><fieldset disabled aria-describedby="submit-note"><input type="url" aria-label="A link to your game" placeholder="https://your-game.example" /><button class="button" type="submit">Not open yet</button></fieldset></form>
    <p class="note-line" id="submit-note">This form is switched off, so nothing is sent. We only list games we've played ourselves.</p></div>
</div></div></section>
</main>`
