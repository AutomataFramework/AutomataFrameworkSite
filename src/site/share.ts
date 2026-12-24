import { EXAMPLES } from '../examples/list.ts'
import type { SiteFacts } from '../facts/site-facts.ts'

export const shareWords = (facts: SiteFacts) => ({
  brand: 'Automata',
  tag: 'Free & MIT',
  title: ['Make a browser game with AI and', 'actually finish it.'],
  line: `A free game kit for Claude, ChatGPT, and Gemini, with ${facts.liveSlugs.length} demos to play.`,
  games: EXAMPLES.filter((one) => ['page-around-the-game', 'move-with-anything'].includes(one.slug)).map(
    ({ name, slug }) => ({ name, slug }),
  ),
})
export function sharePage(facts: SiteFacts, style: string) {
  const { brand, tag, title, line, games } = shareWords(facts)
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${style}"></head><body><div class="share">
 <div class="share-top"><span class="brand"><i></i>${brand}</span><span class="tag solid">${tag.replace('&', '&amp;')}</span></div>
 <h1>${title[0]} <em>${title[1]}</em></h1><p class="share-line">${line}</p>
 <div class="share-row">${games.map(({ name, slug }) => `<div class="thumb"><img src="/examples/${slug}.png" alt="${name}"></div>`).join('')}</div>
 </div></body></html>`
}
