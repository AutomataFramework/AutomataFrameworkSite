import { CLAIMS } from '../../facts/claims.ts'
import type { SiteFacts } from '../../facts/site-facts.ts'
import { escapeText, GH, icon } from '../icons.ts'
import { bandHead, more, pageHead } from '../parts.ts'

const labels: Record<string, string> = {
  core: 'The rules',
  '2d': 'Drawing',
  shell: 'The page around',
  extensions: 'Opt-in features',
  rooms: 'Online play',
  tools: 'Checks and tools',
  'create-automata': 'The starter',
  '3d': '3D drawing',
  physics: '3D physics',
  worlds: '3D maps',
  'characters-3d': '3D characters',
  'base-3d': '3D figures',
  'build-3d': '3D files',
  art: 'Build-time art',
}

export function proof(facts: SiteFacts) {
  const rows = [
    ['Demos live on this site', facts.liveSlugs.length, 'The site’s list of demos'],
    ['Demos being built', facts.upcoming.length, 'The examples repository'],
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
      'Where the demos are checked',
      facts.siteEngines
        .map((engine) => (engine === 'webkit' ? 'WebKit' : engine.charAt(0).toUpperCase() + engine.slice(1)))
        .join(', '),
      'This site’s test settings',
    ],
  ]
  const licenses = new Set(facts.packages.map((item) => item.license))
  if (licenses.size !== 1) throw Error('Update the package licences on the Proof page.')
  const order = Object.keys(labels)
  const rank = (folder: string) => {
    const index = order.indexOf(folder)
    return index < 0 ? order.length : index
  }
  const packages = facts.packages.toSorted((left, right) => rank(left.folder) - rank(right.folder))
  return `<main>
${pageHead('Proof', 'Numbers you can check.', 'Every number on this site is read from the toolkit when the site is built, and every “Works today” must pass a check, or the build fails.')}
<section class="band snug" aria-labelledby="facts-title"><div class="wrap">
${bandHead('facts-title', 'Live facts', 'Read at build time.', `Built from the toolkit at <a href="${GH}/AutomataFramework/commit/${facts.sources.framework}"><code>${facts.sources.framework.slice(0, 8)}</code></a>.`)}
<div class="panel scroll" tabindex="0" role="region" aria-label="Live facts">
<table class="table"><thead><tr><th scope="col">Fact</th><th scope="col">Today</th><th scope="col">Read from</th></tr></thead>
<tbody>${rows.map(([label, value, source]) => `<tr><th scope="row">${label}</th><td class="value">${escapeText(String(value))}</td><td>${source}</td></tr>`).join('')}</tbody></table>
</div></div></section>
<section class="band snug" id="claims" aria-labelledby="claims-title"><div class="wrap">
${bandHead('claims-title', 'Claims', 'Each “Works today” names its proof.', 'A claim with no proof, or a proof that does not hold, stops the site from being built. So a stamp cannot outlive what it says.')}
<ol class="ledger">${CLAIMS.map(
    (claim, index) => `<li><span class="n">${String(index + 1).padStart(2, '0')}</span>
<div><h3>${claim.title}</h3><p>${claim.line} ${claim.state === 'works' ? `Proof: <code>${claim.proof}</code>` : 'No proof yet, so it cannot be stamped.'}</p></div>
${claim.state === 'works' ? `<span class="stamp works">${icon('check')}<span>Holds</span></span>` : '<span class="stamp building">Being built</span>'}</li>`,
  ).join('')}</ol>
</div></section>
<section class="band tint" id="inside" aria-labelledby="inside-title"><div class="wrap">
${bandHead('inside-title', 'What’s inside', `${packages.length} packages, each with one job.`, 'A 2D game needs the first three. The rest are there when you ask for them.', more('See the files on GitHub', `${GH}/AutomataFramework`))}
<ul class="boxes">${packages.map(({ folder, name, description }) => `<li><span class="label">${labels[folder] ?? escapeText(folder)}</span><code>${escapeText(name)}</code><span>${escapeText(description.replace(' A stand-in for now.', '').replace(' Formats may change.', ''))}</span></li>`).join('')}</ul>
<p class="fine">All ${escapeText([...licenses].join())}. The games and pictures you make with them are yours.</p>
</div></section></main>`
}
