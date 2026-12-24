import type { SiteFacts } from '../../facts/site-facts.ts'
import { code, panel } from '../code.ts'
import { GH } from '../icons.ts'
import { bandHead, eyebrow, numbers } from '../parts.ts'
import { previewVersion } from '../starter.ts'
import { DECISIONS, NEXT_TAG } from './decisions.ts'
import { tools } from './tools.ts'

/** What each outside library is for. The versions come from the facts, so a new pin shows up by itself. */
const SHIPPED: { names: string[]; in: string; where?: string; words: string }[] = [
  { names: ['koota'], in: 'core', words: 'ECS world state for the fixed 60 Hz simulation.' },
  {
    names: ['@dimforge/rapier3d-deterministic-compat'],
    in: 'physics',
    words: 'Deterministic 3D rigid bodies and raycasts.',
  },
  {
    names: ['zod'],
    in: 'core',
    where: 'ten packages',
    words: 'Runtime schemas for scenes, configs, screens and every CLI and MCP input.',
  },
  {
    names: [
      'svelte',
      'nanostores',
      '@nanostores/persistent',
      '@inlang/paraglide-js',
      '@inlang/plugin-message-format',
      'animejs',
      'mediabunny',
      'mitt',
      '@colyseus/sdk',
    ],
    in: 'shell',
    words: 'The browser game shell: menus, HUD, saves, translations, media and joining a room.',
  },
  { names: ['@colyseus/core', '@colyseus/ws-transport'], in: 'rooms', words: 'Multiplayer rooms.' },
  {
    names: ['@modelcontextprotocol/sdk', 'playwright-core', 'commander'],
    in: 'tools',
    words:
      'The <code>automata</code> CLI, the local stdio MCP server, and the headless browser behind screenshots and replays.',
  },
  {
    names: ['pixi.js'],
    in: '2d',
    words: 'The current 2D renderer. It retires into the unified three.js renderer.',
  },
  {
    names: ['@clack/prompts', 'picocolors'],
    in: 'create-automata',
    words: 'The questions the starter asks.',
  },
]
const IN_HOUSE = [
  [
    'in-house 3D renderer',
    'WebGPU first, with a WebGL2 fallback. It also retires into three.js.',
    'packages/3d',
  ],
  [
    'in-house PNG encoder',
    'Deterministic output, kept custom so bake digests stay bit-identical. (A second, <code>zlib</code> encoder in <code>art</code> writes source art.)',
    'packages/build-3d',
  ],
]
const row = (what: string, words: string, where: string) =>
  `<li><span class="pkg">${what}</span><span class="what">${words}</span><span class="where">${where}</span></li>`
const pin = (name: string, version: string) => `${name} <b>${version}</b>`

function shipped(facts: SiteFacts) {
  const rows = SHIPPED.map(({ names, in: folder, where, words }) => {
    const uses: Record<string, string> = facts.packages.find((one) => one.folder === folder)?.uses ?? {}
    const pins = names.map((name) => {
      const version = uses[name]
      if (!version) throw Error(`packages/${folder} no longer uses ${name}. Update the How it's built page.`)
      return pin(name, version)
    })
    return row(pins.join(' · '), words, where ?? `packages/${folder}`)
  })
  return [
    ...rows.slice(0, -1),
    ...IN_HOUSE.map(([what = '', words = '', where = '']) => row(what, words, where)),
    rows.at(-1),
  ].join('')
}

const ADOPTED = [
  [
    pin('three', '0.188.0'),
    '<code>THREE.WebGPURenderer</code> and TSL. One renderer for 2D and 3D, with automatic WebGL2 fallback.',
    'replaces 2d + 3d backends',
  ],
  [
    pin('three-mesh-bvh', '0.10.1'),
    'Picking and editor rays only. Never used for simulation rays.',
    'packages/3d',
  ],
  [
    `${pin('navcat', '0.5.0')} · ${pin('math', '0.2.0')}`,
    'Baked navigation meshes. In-game paths come later.',
    'packages/build-3d',
  ],
  [
    pin('fflate', '0.8.4'),
    'Zip packaging with a fixed timestamp, so two builds of the same game match byte for byte.',
    'packages/tools',
  ],
  [
    pin('meshoptimizer', '1.3.0'),
    'Mesh simplification at build time. It waits until after Gate A.',
    'packages/build-3d',
  ],
]

const stack = (
  facts: SiteFacts,
) => `<section class="band tint snug" id="stack" aria-labelledby="stack-title"><div class="wrap">
  ${bandHead('stack-title', 'Packages &amp; stack', 'What we depend on, at the versions we pin.', `Framework packages are at <code>${previewVersion(facts)}</code> under the npm <code>preview</code> tag. Each list below says where its version numbers come from.`)}
  <article class="tile"><header><h3>Shipped today</h3><span class="tag solid">main</span></header>
    <p class="pins">Versions are exact pins read from each <code>package.json</code> on <code>main</code>, at <a href="${GH}/AutomataFramework/commit/${facts.sources.framework}">${facts.sources.framework.slice(0, 8)}</a>.</p>
    <ul class="stack">${shipped(facts)}</ul></article>
  <article class="tile wide"><header><h3>Adopted and pinned</h3>${NEXT_TAG}</header>
    <p class="pins">Versions fixed in Spec A §8.6. None is installed yet. Each needs owner approval in its unit.</p>
    <ul class="stack">${ADOPTED.map(([what = '', words = '', where = '']) => row(what, words, where)).join('')}</ul></article>
  <article class="tile wide" id="spike"><header><h3>Spike (M4B.2)</h3><span class="tag dot">being trialled</span></header>
    <p class="pins">A trial with no code compiled yet. It is not adopted.</p>
    <ul class="stack">${row(`Rust light baker · ${pin('rayon', '1.12.0')} · ${pin('glam', '0.34.4')} · ${pin('parry3d', '0.31.1')} or ${pin('bvh', '0.13.0')}`, 'An offline multi-bounce light baker. <code>packages/tools</code> would start it, and <code>packages/build-3d</code> owns the file format across a boundary of plain binary and JSON files. A shipped game stays TypeScript and <code>three</code> only.', 'offline only')}</ul>
    <p class="pass-head">It passes only if all four hold.</p>
    <ol class="pass"><li>One thread and many threads give equal bytes.</li><li>Windows, Linux and macOS give equal bytes, or one named platform bakes and the result is committed.</li><li>The picture is clearly better than today's baker, or the bake is at least five times faster at equal quality.</li><li>The program builds in CI from the pinned compiler and lock file.</li></ol>
    <p class="fallback">If it fails, today's TypeScript baker stays.</p></article>
</div></section>`

/** The rows of the workspace, from the bottom up. A test checks them against what each package uses. */
export const LAYERS = [
  {
    level: 'Layer 0',
    folders: ['core', 'art', 'base-3d', 'rooms'],
    why: 'These import no other workspace package. core holds the ECS world, the fixed step, schemas, record and replay.',
  },
  {
    level: 'Layer 1',
    folders: ['2d', '3d', 'shell', 'tools'],
    why: 'Rendering, the game shell, and the CLI with its MCP server. Each one imports core. tools also imports art.',
  },
  {
    level: 'Layer 2',
    folders: ['physics', 'build-3d', 'extensions'],
    why: "physics takes scene types from 3d. build-3d imports 3d and art. extensions imports the shell's extension kit.",
  },
  {
    level: 'Layer 3',
    folders: ['characters-3d', 'worlds'],
    why: 'characters-3d builds on 3d, base-3d and build-3d. worlds builds on 3d, physics and extensions.',
  },
  {
    level: 'On top',
    folders: ['create-automata', 'sample-3d', 'examples-3d'],
    why: 'The starter and the example games. No package in the rows above imports them.',
  },
]
const layers = `<section class="band" id="layers" aria-labelledby="layers-title"><div class="wrap">
  ${bandHead('layers-title', 'Workspace layers', 'Imports point one way.', 'A package imports only from the rows above its own. The rows come from the source imports on <code>main</code>, and they follow the package graph in Spec A §8.2, which puts <code>art</code> at the bottom next to <code>core</code>.')}
  <ol class="layers panel dark">${LAYERS.map(({ level, folders, why }) => `<li><span class="level">${level}</span><ul class="chips">${folders.map((folder) => `<li>${folder}</li>`).join('')}</ul><span class="why">${why}</span></li>`).join('')}</ol>
  <p class="layers-note">Every part also has a line budget, checked by <code>scripts/check-line-budgets.ts</code>. When a part outgrows its budget we split the part and leave the number alone. Test-only dependencies are left out of the rows. Spec A is the framework refactor design kept in the repository's <code>docs</code> folder.</p>
</div></section>`

const decisions = `<section class="band tint" id="decisions" aria-labelledby="decisions-title"><div class="wrap">
  ${bandHead('decisions-title', 'Core decisions', 'Six decisions and what each one cost.', 'Short records in the usual shape: what we decided, why, and the trade-off we live with.')}
  <div class="adrs">${DECISIONS.map(
    (
      { title, decision, why, cost },
      at,
    ) => `<article class="adr"><header><span class="no">ADR 0${at + 1}</span><h3>${title}</h3></header>
    <dl><div><dt>Decision</dt><dd>${decision}</dd></div><div><dt>Why</dt><dd>${why}</dd></div><div><dt>Trade-off</dt><dd>${cost}</dd></div></dl></article>`,
  ).join('')}</div>
</div></section>`

const MCP = `{
  "mcpServers": {
    "automata": {
      "command": "npx",
      "args": ["--no-install", "automata", "mcp"]
    }
  }
}`
const entry = (
  facts: SiteFacts,
) => `<section class="band" id="interface" aria-labelledby="interface-title"><div class="wrap">
  ${bandHead('interface-title', 'CLI &amp; MCP', 'Nine builtins, two front doors.', `The starter writes <code>AGENTS.md</code>, <code>CLAUDE.md</code> and <code>.mcp.json</code> next to the game. The 3D starter adds ${facts.skills3D.length} skills and the 2D starter ${facts.skills.length}, mirrored into <code>.agents/skills</code> and <code>.claude/skills</code>.`)}
  <div class="kit"><div><h3>Command to tool</h3>
    <table class="maps"><thead><tr><th scope="col">Command</th><th scope="col">MCP tool</th></tr></thead><tbody>${tools.map(({ command, tool }) => `<tr><td>${command}</td><td>${tool}</td></tr>`).join('')}</tbody></table>
    <p class="layers-note">The server name is <code>automata</code> and the transport is stdio. <code>link</code> publishes the project, so the starter's guide tells an agent to ask first.</p></div>
  ${panel('.mcp.json', code(MCP, 'json'), MCP)}</div>
</div></section>`

const CREDITS: [string, string[]][] = [
  [
    'Libraries and ecosystems',
    [
      '<b>pmndrs</b> for <code>koota</code>',
      '<b>Dimforge</b> for <code>rapier3d</code> and <code>parry3d</code>',
      '<b>mrdoob and contributors</b> for <code>three.js</code>',
      '<b>Garrett Johnson</b> for <code>three-mesh-bvh</code>',
      '<b>Isaac Mason</b> for <code>navcat</code>',
      '<b>Arseny Kapoulkine</b> for <code>meshoptimizer</code>',
      '<b>Arjun Barrett</b> for <code>fflate</code>',
      '<b>Colin McDonnell</b> for <code>zod</code>',
      '<b>The Svelte team</b>, <b>Colyseus</b>, <b>Pixi.js</b>, <b>Playwright</b> and the <b>Model Context Protocol</b>',
    ],
  ],
  [
    'Technical ideas',
    [
      '<b>Pre-baked multi-bounce lighting</b> and probe volumes, as in Quake, Source and Unreal Lightmass.',
      "<b>Thomas Ricouard's <i>Afterlight</i></b>, a browser proof that three.js pairs well with offline multi-bounce diffuse GI.",
      '<b>3D Gaussian Splatting</b> (Kerbl et al., SIGGRAPH 2023), behind the baked procedural characters.',
      '<b>GGPO</b> rollback netcode, for fixed-step simulation that can be replayed from inputs.',
      '<b>Bevy and Godot</b>, for data-driven ECS and text-first scenes. We adapted both to zod-validated JSON for browser tooling and AI editors.',
    ],
  ],
  [
    'Visual and site design',
    [
      '<b>Sanzo Wada</b>, <i>A Dictionary of Color Combinations</i> (<i>Haishoku Sōkan</i>), for the blue and white palette.',
      '<b>Blood Lang</b>, for a technical site that stays clean, direct and low on clutter.',
    ],
  ],
]
const credits = `<section class="band tint" id="credits" aria-labelledby="credits-title"><div class="wrap">
  ${bandHead('credits-title', 'Credits &amp; design inspirations', 'Whose work this stands on.', "Automata is mostly other people's good ideas arranged carefully. These are the ones we lean on hardest.")}
  <div class="credits">${CREDITS.map(([title, lines]) => `<div><h3>${title}</h3><ul>${lines.map((line) => `<li>${line}</li>`).join('')}</ul></div>`).join('')}</div>
</div></section>`

const JUMPS = [
  ['stack', 'Packages &amp; stack'],
  ['layers', 'Workspace layers'],
  ['decisions', 'Decisions'],
  ['interface', 'CLI &amp; MCP'],
  ['credits', 'Credits'],
]

export function architecture(facts: SiteFacts) {
  if (facts.packages.some((one) => one.license !== 'MIT'))
    throw Error("A package is not MIT. Update the How it's built page.")
  return `<main>
<section class="page-head" aria-labelledby="page-title"><div class="wrap row">
  <div>${eyebrow('Architecture')}<h1 id="page-title">How Automata is built.</h1>
    <p class="lede">This page is for engineers. It lists what the framework depends on, how the packages stack, and the six decisions that shape everything else, each with the cost we accepted. Anything tagged ${NEXT_TAG} is decided in the spec but not in the shipping packages yet.</p>
    <nav class="jump" aria-label="On this page">${JUMPS.map(([id, words]) => `<a href="#${id}">${words}</a>`).join('')}</nav></div>
  ${numbers([
    ['60 Hz', 'fixed step'],
    [String(tools.length), 'CLI + MCP tools'],
    ['MIT', 'every package'],
  ])}
</div></section>
${stack(facts)}${layers}${decisions}${entry(facts)}${credits}</main>`
}
