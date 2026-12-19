// The examples block, as plain HTML: the site runs no scripts, so every pick is a link to that example's own page,
// which shows the same block with it picked. The build (vite.config.ts) puts the block where a page says
// `<!-- examples -->`, and an example page's share tags where it says `<!-- examples:head -->`.
import { EXAMPLES, type Example, filesAddress, GROUPS, playAddress } from './list.ts'

const LIVE = 'https://automataframework.com'

const asText = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function find(slug: string): Example {
  const example = EXAMPLES.find((one) => one.slug === slug)
  if (!example) throw new Error(`There is no example "${slug}" in src/examples/list.ts.`)
  return example
}

/** Which example a built page shows, and its name's heading level: the home page shows the first. */
export function pickedOn(path: string): { slug: string; heading: 1 | 2 } | null {
  if (path === '/index.html' || path === '/') return { slug: EXAMPLES[0]?.slug ?? '', heading: 2 }
  const slug = /^\/examples\/([a-z0-9-]+)\/index\.html$/.exec(path)?.[1]
  return slug ? { slug, heading: 1 } : null
}

function frames(picked: Example, name: string): string {
  if (!picked.twoWindows)
    return `<div class="frame${picked.pane ? ' pane' : ''}"><iframe src="${playAddress(picked)}" title="${name}" allow="fullscreen; gamepad; autoplay"></iframe></div>`

  const address = playAddress(picked)
  const windows = [1, 2].map(
    (number) => `<div class="online-window window-${number}">
      <p class="who">Window ${number}</p>
      <div class="frame"><iframe src="${address}?embed=1&amp;window=${number}&amp;channel=site-play-online" title="${name}, Window ${number}" allow="fullscreen; gamepad; autoplay; clipboard-write; clipboard-read"></iframe></div>
    </div>`,
  )
  return `<input class="online-pick" type="radio" name="online-window" id="online-window-1" checked />
    <input class="online-pick" type="radio" name="online-window" id="online-window-2" />
    <div class="online-tabs" role="group" aria-label="Switch window">
      <label for="online-window-1">Window 1</label>
      <label for="online-window-2">Window 2</label>
    </div>
    <div class="online-windows">${windows.join('')}</div>
    <div class="online-controls"><iframe src="${address}?controls=1&amp;theme=site&amp;channel=site-play-online" title="${name} controls"></iframe></div>`
}

/** The block, with `slug` picked and its name as a heading of `heading`'s level. */
export function examplesBlock(slug: string, heading: 1 | 2): string {
  const picked = find(slug)
  const group = GROUPS.find((one) => one.examples.includes(picked))?.label ?? ''
  const rows = GROUPS.map((one) => {
    const links = one.examples.map((example) => {
      const current = example === picked ? ' aria-current="page"' : ''
      const mark = example === picked ? '<span aria-hidden="true">▶</span>' : ''
      return `<a class="row" href="/examples/${example.slug}/"${current}>${asText(example.name)}${mark}</a>`
    })
    return `<div class="group"><p>${asText(one.label)}</p>${links.join('')}</div>`
  })
  const name = asText(picked.name)
  // On a phone the names scroll sideways, and Firefox would make that row a Tab stop of its own, with no ring the
  // fade could show. tabindex -1 keeps it out of the Tab order; Tab still reaches each name, which scrolls into view.
  return `<section class="examples" id="examples" aria-label="Examples">
  <nav aria-label="Pick an example" tabindex="-1">${rows.join('')}</nav>
  <div class="picked">
    <div class="above"><p>${asText(group)}</p></div>
    ${frames(picked, name)}
    <div class="about">
      <div>
        <h${heading} class="title">${name}</h${heading}>
        <p class="line">${asText(picked.line)}</p>
        <p class="address">automataframework.com/examples/${picked.slug}/</p>
      </div>
      <div class="actions">
        <a class="btn" href="${playAddress(picked)}">Play full screen</a>
        <a class="btn quiet" href="${filesAddress(picked)}">See its files</a>
      </div>
    </div>
    <p class="more">Want to make one like this? <a href="/#join">Put your name on the waitlist</a>.</p>
  </div>
</section>`
}

/** An example page's title and share tags: its own title, line and picture. */
export function exampleHead(slug: string): string {
  const example = find(slug)
  const title = asText(`${example.name}: an Automata example`)
  const line = asText(example.line)
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${line}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${line}" />`,
    `<meta property="og:url" content="${LIVE}/examples/${example.slug}/" />`,
    `<meta property="og:image" content="${LIVE}/examples/${example.slug}.png" />`,
  ].join('\n    ')
}
