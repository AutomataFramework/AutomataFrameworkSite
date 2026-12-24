import { icon } from '../site/icons.ts'
import { EXAMPLES, type Example, filesAddress, GROUPS, playAddress } from './list.ts'

const asText = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function find(slug: string): Example {
  const example = EXAMPLES.find((one) => one.slug === slug)
  if (!example) throw new Error(`There is no example "${slug}" in src/examples/list.ts.`)
  return example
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

/** The block, with `slug` picked. */
export function examplesBlock(slug: string, upcoming: { name: string }[] = []): string {
  const picked = find(slug)
  const group = GROUPS.find((one) => one.examples.includes(picked))?.label ?? ''
  const rows = GROUPS.map((one) => {
    const links = one.examples.map((example) => {
      const current = example === picked ? ' aria-current="page"' : ''
      const mark = example === picked ? icon('play') : ''
      return `<a class="row" href="/examples/${example.slug}/"${current}>${asText(example.name)}${mark}</a>`
    })
    return `<div class="group"><p class="label">${asText(one.label)}</p>${links.join('')}</div>`
  })
  if (upcoming.length)
    rows.push(
      `<div class="group"><p class="label">Coming next</p>${upcoming.map((one) => `<span class="row soon">${asText(one.name)}<span>Soon</span></span>`).join('')}</div>`,
    )
  const name = asText(picked.name)
  // On a phone the names scroll sideways, and Firefox would make that row a Tab stop of its own, with no ring the
  // fade could show. tabindex -1 keeps it out of the Tab order; Tab still reaches each name, which scrolls into view.
  return `<section class="examples" id="examples" aria-label="Examples">
  <nav aria-label="Pick an example" tabindex="-1">${rows.join('')}</nav>
  <div class="picked" data-frame="${picked.phoneFrame}">
    <div class="above label"><p>${asText(group)}</p></div>
    ${frames(picked, name)}
    <div class="about">
      <div>
        <h1 class="title">${name}</h1>
        <p class="line">${asText(picked.line)}</p>
        <p class="address">automataframework.com/examples/${picked.slug}/</p>
      </div>
      <div class="ctas">
        <a class="button" href="${playAddress(picked)}">Play full screen</a>
        <a class="button line" href="${filesAddress(picked)}">See its files</a>
      </div>
    </div>
  </div>
</section>`
}
