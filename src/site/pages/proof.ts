import { CLAIMS } from '../../facts/claims.ts'
import type { SiteFacts } from '../../facts/site-facts.ts'
import { head } from '../chrome.ts'
import { escapeText, GH, icon } from '../icons.ts'

const labels: Record<string, string> = {
  core: 'The rules',
  '2d': 'Drawing',
  shell: 'The page around',
  extensions: 'Opt-in features',
  rooms: 'Online play',
  tools: 'Checks and tools',
  'create-automata': 'The starter',
  art: 'Build-time art',
}

export function proof(facts: SiteFacts) {
  const rows = [
    ['Examples live on this site', facts.liveSlugs.length, 'The site’s list of examples'],
    ['Examples being built', facts.upcoming.length, 'The examples repository'],
    [
      'Languages built in',
      `${facts.languages.length} (${facts.languages.join(', ')})`,
      'The shell’s message files',
    ],
    ['Packages', facts.packages.length, 'The toolkit’s packages folder'],
    ['Opt-in extensions', facts.extensions.length, 'The extensions package’s entry points'],
    [
      'Checked behaviours',
      `${facts.featureRows} in ${facts.featureGroups} groups`,
      'The feature map, one test named per row',
    ],
    ['Commands in a new game', facts.commands.length, 'The starter’s scripts'],
    ['Skills in a new game', facts.skills.length, 'The starter’s skills folder'],
    ['Where the toolkit is checked', facts.frameworkEngines.join(', '), 'The toolkit’s test settings'],
    [
      'Where the examples are checked',
      facts.siteEngines
        .map((engine) => (engine === 'webkit' ? 'WebKit' : engine.charAt(0).toUpperCase() + engine.slice(1)))
        .join(', '),
      'This site’s test settings',
    ],
  ]
  const licenses = new Set(facts.packages.filter((item) => item.folder !== 'art').map((item) => item.license))
  const art = facts.packages.find((item) => item.folder === 'art')
  if (!art || licenses.size !== 1) throw Error('Update the package licences on the Proof page.')
  const order = Object.keys(labels)
  const rank = (folder: string) => {
    const index = order.indexOf(folder)
    return index < 0 ? order.length : index
  }
  const packages = facts.packages.toSorted((left, right) => rank(left.folder) - rank(right.folder))
  return `<main>
${head('Proof', 'Numbers you can check.', 'Every number on this site is read from the toolkit when the site is built, and every “Works today” must pass a check, or the build fails.')}
<section class="step"><div class="wrap">
<p class="kicker label">Live facts</p><h2>Read at build time.</h2>
<p class="sub wide">Built from the toolkit at <a class="commit" href="${GH}/AutomataFramework/commit/${facts.sources.framework}"><code>${facts.sources.framework.slice(0, 8)}</code></a>.</p>
<div class="panel scroll" tabindex="0" role="region" aria-label="Live facts">
<table class="facts-table"><thead><tr><th scope="col">Fact</th><th scope="col">Today</th><th scope="col">Read from</th></tr></thead>
<tbody>${rows.map(([label, value, source]) => `<tr><th scope="row">${label}</th><td class="value">${escapeText(String(value))}</td><td>${source}</td></tr>`).join('')}</tbody></table>
</div></div></section>
<section class="step" id="claims"><div class="wrap">
<p class="kicker label">Claims</p><h2>Each “Works today” names its proof.</h2>
<p class="sub wide">A claim with no proof, or a proof that does not hold, stops the site from being built. So a stamp cannot outlive what it says.</p>
<ol class="ledger">${CLAIMS.map(
    (claim, index) => `<li><span class="n">${String(index + 1).padStart(2, '0')}</span>
<div><h3>${claim.title}</h3><p>${claim.state === 'works' ? `Proof: <code>${claim.proof}</code>` : 'No proof yet, so it cannot be stamped.'}</p></div>
${claim.state === 'works' ? `<span class="stamp works">${icon.check}<span>Holds</span></span>` : '<span class="stamp building">Being built</span>'}</li>`,
  ).join('')}</ol>
</div></section>
<section class="step" id="inside"><div class="wrap">
<p class="kicker label">What’s inside</p><h2>${packages.length} packages, each with one job.</h2>
<p class="sub wide">A game needs the first three. The rest are there when you ask for them.</p>
<div class="cards three">${packages.map(({ folder, name, description }) => `<div class="card"><span class="label">${labels[folder] ?? escapeText(folder)}</span><code>${escapeText(name)}</code><span>${folder === 'art' ? 'At build time, turns AI-made pictures into clean pixel art with a small fixed set of colours.' : escapeText(description.replace(' A stand-in for now.', '').replace(' Formats may change.', ''))}</span></div>`).join('')}</div>
<p class="aside">All ${escapeText([...licenses].join())}, except the art package, which is ${escapeText(art.license)} and runs only at build time. Games never load it, and the pictures it makes are yours.</p>
<p class="more"><a href="${GH}/AutomataFramework">See the toolkit’s files on GitHub ${icon.arrow}</a></p>
</div></section></main>`
}
