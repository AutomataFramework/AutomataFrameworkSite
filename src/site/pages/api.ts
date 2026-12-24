import { API } from '../api-list.ts'
import { pageHead } from '../parts.ts'

const pill = (folder: string) =>
  `<button hidden type="button" data-pkg="${folder}" aria-pressed="${!folder}">${folder || 'All'}</button>`

export const api = () => `<main>
${pageHead('API reference', 'Every name, by package.', 'The names a game uses most. Pick a package, or type a name.')}
<div class="wrap api">
<div class="filter" role="search" hidden>
<label class="label" for="api-filter">Filter the reference
<input id="api-filter" type="search" autocomplete="off" placeholder="Try replay, draw or stick" /></label>
<div class="packages" role="group" aria-label="Package">${['', ...API.map((group) => group.folder)].map(pill).join('')}</div>
<p class="count" role="status"></p>
</div>
${API.map(
  ({ folder, line, entries }) => `<section class="pkg" id="${folder}">
<div class="pkg-head"><h2>@automataframework/${folder}</h2><p>${line}</p></div>
<dl class="entries">${entries.map((entry) => `<div class="entry" id="${entry.name.replaceAll(' ', '-')}"><dt>${entry.name}</dt><dd>${entry.line}</dd></div>`).join('')}</dl>
</section>`,
).join('')}
<p class="fine">This page lists selected names. Formats may change while the toolkit is a preview.</p>
</div></main>`
