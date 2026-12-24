import type { SiteFacts } from '../../facts/site-facts.ts'
import { code, copyButton, panel, tabs } from '../code.ts'
import { escapeText, GH, icon } from '../icons.ts'
import { previewVersion } from '../starter.ts'
import { firstGame } from './first-game.ts'
import { type Block, type Page, type Section, written } from './guides.ts'
import { guideList } from './sidebar.ts'

export const FIRST: Page = {
  title: 'Make your first game',
  slug: 'first-game',
  group: 'Get started',
  line: "You'll have a small game running in about five minutes. Your AI does the typing.",
  body: firstGame,
}

/** The older guides name their parts, and the first page lists its blocks. Both read as one list of blocks here. */
const blocksOf = ({ paragraphs = [], panel, panelTitle, items, blocks = [] }: Section): Block[] => [
  ...paragraphs.map((words) => ({ kind: 'words' as const, words })),
  ...(panel ? [{ kind: 'panel' as const, title: panelTitle, lines: panel }] : []),
  ...(items ? [{ kind: 'list' as const, items }] : []),
  ...blocks,
]

function html(block: Block): string {
  switch (block.kind) {
    case 'words':
      return `<p class="words">${escapeText(block.words)}</p>`
    case 'list':
      return `<ul class="list">${block.items.map((item) => `<li>${escapeText(item)}</li>`).join('')}</ul>`
    case 'panel':
      return panel(block.title, code(block.lines.join('\n'), block.language), block.copied)
    case 'note':
      return `<div class="note">${icon(block.mark)}<div><b>${block.title}</b><p>${escapeText(block.words)}</p></div></div>`
    case 'links':
      return `<div class="next">${block.links.map(({ small, words, to }) => `<a href="${to}"><small>${small}</small><b>${escapeText(words)}</b></a>`).join('')}</div>`
    case 'tabs': {
      const { picks, labels } = tabs(
        block.name,
        block.tabs.map((tab) => tab.title),
      )
      const buttons = block.tabs.map((tab, at) =>
        copyButton(tab.copied, 'Copy', `copy pane pane-${at + 1}`, tab.copyLabel),
      )
      const panes = block.tabs.map(
        (tab, at) =>
          `<div class="pane pane-${at + 1}">${code(tab.lines.join('\n'), tab.language ?? 'term')}</div>`,
      )
      return `<div class="block dark tab-root" role="group" aria-label="${block.label}">${picks}<div class="win-bar">${labels}${buttons.join('')}</div>${panes.join('')}</div>`
    }
  }
}

const fence = (lines: string[]) => ['```', ...lines, '```'].join('\n')
function text(block: Block): string {
  switch (block.kind) {
    case 'words':
      return block.words
    case 'list':
      return block.items.map((item) => `- ${item}`).join('\n')
    case 'panel':
      return `${block.title}\n\n${fence(block.lines)}`
    case 'note':
      return `**${block.title}** ${block.words}`
    case 'links':
      return block.links.map(({ words, to }) => `- [${words}](https://automataframework.com${to})`).join('\n')
    case 'tabs':
      return block.tabs.map((tab) => `${tab.title}\n\n${fence(tab.lines)}`).join('\n\n')
  }
}

/** The page as Markdown, for the copy button and `llms-full.txt`. */
export const guideText = (guide: Page) =>
  [
    `## ${guide.title}`,
    ...(guide === FIRST ? [guide.line] : []),
    ...guide.body.flatMap((section) => [
      ...(section.title ? [`### ${section.title}`] : []),
      ...blocksOf(section).map(text),
    ]),
  ].join('\n\n')

function layout(facts: SiteFacts, guide: Page, path: string, tags: string[], after = '') {
  const version = previewVersion(facts)
  const title = escapeText(guide.title)
  const list = guideList(guide, path, version)
  const [opening, ...rest] = guide.body
  const lede = opening?.title === undefined ? (opening?.paragraphs?.join(' ') ?? '') : guide.line
  const sections = opening?.title === undefined ? rest : guide.body
  const headings = sections.flatMap(({ id, title, short }) => (id ? [{ id, short: short ?? title }] : []))
  return `<details class="docs-bar"><summary>${icon('book')}<span>${guide.group}</span>${icon('next')}<b>${title}</b>${icon('next', 'drop')}</summary>${list}</details>
<div class="docs">${list}
<main class="doc"><article class="doc-in">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/docs/">Guides</a>/<span>${guide.group}</span>/<span>${title}</span></nav>
  <h1>${title}${guide === FIRST ? '.' : ''}</h1>
  <p class="lede">${escapeText(lede)}</p>
  <div class="meta"><span class="tag dot">Preview ${version}</span>${tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}</div>
  ${sections
    .map(
      (section, at) =>
        `<h2 id="${section.id}"><span class="no">${String(at + 1).padStart(2, '0')}</span>${escapeText(section.title ?? '')}</h2>${blocksOf(section).map(html).join('\n')}`,
    )
    .join('\n')}${after}
</article></main>
<aside class="toc" aria-label="On this page">
  <h2>ON THIS PAGE</h2>
  <ol>${headings.map(({ id, short }) => `<li><a href="#${id}">${escapeText(short ?? '')}</a></li>`).join('')}</ol>
  <h2>FOR YOUR AI</h2>
  <div class="acts">${copyButton(guideText(guide), 'Copy as Markdown', 'first')}
    <a href="/llms.txt">${icon('file')}Open llms.txt</a>
    <a href="${GH}/AutomataFrameworkSite/blob/main/src/site/docs/${guide.slug}.ts">${icon('edit')}Edit this page</a></div>
  <p class="hint">Every guide is also plain text your AI can read. <code>llms.txt</code> lists them all.</p>
</aside></div>`
}

export const docs = (facts: SiteFacts) => layout(facts, FIRST, '/docs/', ['Node 24+', 'About 5 min'])

export function guidePage(facts: SiteFacts, guide: (typeof written)[number]) {
  const next = written[written.indexOf(guide) + 1]
  const to = next ? `/docs/${next.slug}/` : '/start/'
  return layout(
    facts,
    guide,
    `/docs/${guide.slug}/`,
    [],
    `<nav class="next" aria-label="Next page"><a href="${to}"><small>Next</small><b>${escapeText(next?.title ?? 'Quick start, by hand')}</b></a></nav>`,
  )
}
