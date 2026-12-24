import { examplesBlock } from '../../examples/block.ts'
import { EXAMPLES, type Example, filesAddress, GROUPS } from '../../examples/list.ts'
import type { SiteFacts } from '../../facts/site-facts.ts'
import { escapeText, icon } from '../icons.ts'
import { bandHead, numbers, pageHead, remix } from '../parts.ts'
import { askFor, PREVIEW_NOTE } from '../starter.ts'

const kindOf = (label: string) => label.toLowerCase().replaceAll(' ', '-')
const groupOf = (example: Example) => GROUPS.find((group) => group.examples.includes(example))?.label ?? ''

// These link previews include a 52px player toolbar and a 64px controls strip.
const framed = new Set([
  'save-and-come-back',
  'music-and-sounds',
  'say-hello',
  'record-and-replay',
  'change-it-live',
  'one-more-episode',
])

/** `full` cards sit in the gallery, where there is room for the source. */
export function demoCard(example: Example, full: boolean) {
  const { slug, line, remix: wish } = example
  const name = escapeText(example.name)
  const heading = full ? 'h2' : 'h3'
  const category = groupOf(example)
  const prompt = `${askFor(wish)} For ideas, read ${filesAddress(example)}`
  return `<article class="card" data-kinds="${kindOf(category)}">
  <a class="thumb" href="/examples/${slug}/" aria-label="Play ${name}"><img${framed.has(slug) ? ' class="framed"' : ''} src="/examples/${slug}.png" width="1200" height="630" alt="" loading="lazy" /><span class="go">${icon('play')}</span></a>
  <div class="card-body"><span class="tag">${category}</span><${heading}>${name}</${heading}><p>${escapeText(line)}</p>
    <div class="card-actions"><a class="button small" href="/examples/${slug}/" aria-label="Play ${name} now">${icon('play')}Play now</a>${remix(prompt, full ? 'Copy remix prompt' : 'Remix prompt')}${full ? `<a class="source" href="${filesAddress(example)}" aria-label="Source of ${name}">Source</a>` : ''}</div>
  </div></article>`
}

export const filterPill = (name: string, value: string, words: string, count: number, on = false) =>
  `<label><input class="pick" type="radio" name="${name}" value="${value}"${on ? ' checked' : ''} />${words} <span>${count}</span></label>`

export const examples = () => `<main>
${pageHead(
  'Play Demos',
  'Small games you can play here and remix.',
  'Every demo here is tiny. Each one shows off a single idea, runs right in your browser, and comes with a remix prompt you can paste into Claude, ChatGPT, or Gemini when you want a version of your own.',
  numbers([
    [String(EXAMPLES.length), 'demos'],
    ['1 click', 'to play'],
    ['Free', 'to remix'],
  ]),
)}
<div class="filters"><div class="wrap">
  <div class="pills" role="group" aria-label="Filter the demos">${filterPill('kind', 'all', 'All', EXAMPLES.length, true)}${GROUPS.map((group) => filterPill('kind', kindOf(group.label), group.label, group.examples.length)).join('')}</div>
  <button hidden type="button" class="hold find" data-search>${icon('search')}Find a demo</button>
</div></div>
<section class="gallery" aria-label="All demos"><div class="wrap cards three">${EXAMPLES.map((one) => demoCard(one, true)).join('')}</div>
  <div class="wrap"><p class="fine">These demos are 2D. The 3D ones come next, once the 3D packages are on npm. ${PREVIEW_NOTE}</p></div></section>
</main>`

export const example = (facts: SiteFacts, slug: string) =>
  `<main data-example="${slug}" class="example-page${slug.startsWith('play-') ? ' multiplayer' : ''}">
  <div class="wrap">${examplesBlock(slug, facts.upcoming)}</div>
  <section class="band tint" aria-labelledby="next-title"><div class="wrap">
    ${bandHead('next-title', 'Make your own', 'Want to make one like this?', `One prompt makes a small game you can play and change. ${PREVIEW_NOTE}`)}
    <div class="ctas"><a class="button" href="/docs/">Start free ${icon('arrow')}</a><a class="button line" href="/examples/">All demos</a></div>
  </div></section>
</main>`
