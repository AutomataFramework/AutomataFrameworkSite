import { copyButton } from './code.ts'
import { type IconName, icon } from './icons.ts'

export const eyebrow = (words: string) => `<p class="eyebrow">${words}</p>`

/** What a band of the page is about, and maybe where to read more. */
export const bandHead = (id: string, kicker: string, title: string, words = '', more = '') =>
  `<div class="head"><div>${eyebrow(kicker)}<h2 id="${id}">${title}</h2>${words && `<p>${words}</p>`}</div>${more}</div>`

/** The opening of an inner page. */
export const pageHead = (kicker: string, title: string, words: string, beside = '') =>
  `<section class="page-head" aria-labelledby="page-title"><div class="wrap row">
  <div>${eyebrow(kicker)}<h1 id="page-title">${title}</h1><p class="lede">${words}</p></div>${beside}
</div></section>`

export const numbers = (rows: [string, string][]) =>
  `<dl class="facts">${rows.map(([value, words]) => `<div><dt>${words}</dt><dd>${value}</dd></div>`).join('')}</dl>`

export const more = (words: string, to: string) =>
  `<a class="more" href="${to}"><span>${words}</span>${icon('arrow')}</a>`

export const ticks = (lines: string[], mark: IconName = 'check') =>
  `<ul class="ticks">${lines.map((line) => `<li>${icon(mark)}<span>${line}</span></li>`).join('')}</ul>`

export const startAndPlay = `<a class="button" href="/docs/">Start free ${icon('arrow')}</a><a class="button line" href="/examples/">${icon('play')} Play demos</a>`

export const remix = (prompt: string, words: string) => copyButton(prompt, words, 'button small line')
