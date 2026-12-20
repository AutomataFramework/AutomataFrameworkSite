import { EXAMPLES } from '../examples/list.ts'
import type { SiteFacts } from '../facts/site-facts.ts'
export function shareWords(facts: SiteFacts) {
  return {
    brand: 'automata',
    tag: 'Being built',
    title: 'Finish the game your agent started.',
    line: `${facts.liveSlugs.length} small games you can play, and the toolkit that made them.`,
    games: EXAMPLES.filter((one) => ['page-around-the-game', 'move-with-anything'].includes(one.slug)).map(
      ({ name, slug }) => ({ name, slug }),
    ),
  }
}
export function sharePage(facts: SiteFacts, style: string) {
  const words = shareWords(facts)
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${style}"></head><body><div class="share">
 <div class="share-top"><span class="wordmark">${words.brand}</span><span class="tag"><b>${words.tag}</b></span></div>
 <h1>${words.title}</h1><p class="share-line">${words.line}</p>
 <div class="share-row">${words.games.map((game) => `<div class="frame"><div class="shell-bar"><span>${game.name}</span></div><img class="shell-game" src="/examples/${game.slug}.png" alt=""></div>`).join('')}</div>
 </div></body></html>`
}
