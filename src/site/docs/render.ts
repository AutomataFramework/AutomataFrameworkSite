import { head, searchButton, term } from '../chrome.ts'
import { escapeText, icon } from '../icons.ts'
import { groups, guides, written } from './guides.ts'

type Written = (typeof written)[number]
function navigation(current?: Written) {
  return groups
    .map((group) => {
      const title = current ? `<p class="label">${group}</p>` : `<h2 class="label">${group}</h2>`
      function item(name: string, line: string, path?: string) {
        const label = escapeText(name)
        const content = current ? label : `<strong>${label}</strong><span>${escapeText(line)}</span>`
        const style = current ? '' : ' class="card"'
        return path
          ? `<a${style} href="${path}"${current?.title === name ? ' aria-current="page"' : ''}>${content}</a>`
          : `<div${style} aria-disabled="true">${content}<span class="soon-tag">Soon</span></div>`
      }
      const links =
        guides
          .filter((entry) => entry.group === group)
          .toSorted((a, b) => Number(a.slug === 'faq') - Number(b.slug === 'faq'))
          .map((entry) =>
            item(entry.title, entry.line, entry.state === 'written' ? `/docs/${entry.slug}/` : undefined),
          )
          .join('') +
        (group === 'Start' ? item('Quick Start', 'Make a game, change a file, check it.', '/start/') : '')
      return current ? title + links : `<section>${title}<div class="cards">${links}</div></section>`
    })
    .join('')
}
export function docs() {
  return `<main>${head('Docs', 'Read your way in.', 'Short guides in plain words. <span data-shortcut hidden>Press <span data-key></span> anywhere to search them, the API and the examples.</span>')}
<div class="wrap hub">${searchButton(true)}${navigation()}</div></main>`
}
export function guidePage(guide: Written) {
  const next = written[written.indexOf(guide) + 1]
  const links = navigation(guide)
  return `<main class="wrap doc">
<nav class="side wide-only" aria-label="Docs">${links}</nav>
<details class="side fold"><summary>All docs</summary><nav aria-label="Docs">${links}</nav></details>
<article class="prose"><p class="kicker label">Docs · ${guide.group}</p><h1>${escapeText(guide.title)}</h1>
${guide.body
  .map(
    ({ id, title, paragraphs, panel, panelTitle, items }) => `
${title ? `<h2 id="${id}">${escapeText(title)}</h2>` : ''}
${paragraphs.map((words) => `<p${title ? '' : ' class="lede"'}>${escapeText(words)}</p>`).join('')}
${panel ? term(panelTitle ?? 'my-game/', panel) : ''}
${items?.length ? `<ul>${items.map((item) => `<li>${escapeText(item)}</li>`).join('')}</ul>` : ''}`,
  )
  .join('')}
<nav class="next" aria-label="Next page"><a class="card" href="${next ? `/docs/${next.slug}/` : '/start/'}"><span class="label">Next</span><strong>${escapeText(next?.title ?? 'Quick Start')} ${icon.arrow}</strong></a></nav></article>
<nav class="toc" aria-label="On this page"><p class="label">On this page</p>${guide.body.map(({ id, short }) => (id ? `<a href="#${id}">${escapeText(short ?? '')}</a>` : '')).join('')}</nav></main>`
}
export function guideText(guide: Written) {
  return [
    `## ${guide.title}`,
    ...guide.body.flatMap(({ title, paragraphs, panel, panelTitle, items }) => [
      title,
      ...paragraphs,
      panel && [panelTitle ?? 'my-game/', ...panel].join('\n'),
      items?.map((item) => `- ${item}`).join('\n'),
    ]),
  ]
    .filter(Boolean)
    .join('\n\n')
}
