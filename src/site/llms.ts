import type { SiteFacts } from '../facts/site-facts.ts'
import { API } from './api-list.ts'
import { written } from './docs/guides.ts'
import { guideText } from './docs/render.ts'
import { ROUTES } from './routes.ts'

function address(path: string) {
  if (!ROUTES.some((route) => route.path === path && route.listed)) throw Error(`Missing page ${path}`)
  return `https://automataframework.com${path}`
}
export function plainText(facts: SiteFacts) {
  const map = `# Automata Framework

> A small, agent-first framework for web games. A game is small files with plain names, and the same inputs always give the same game. It is a preview, so formats may change.

## Start
- [Quick start](${address('/start/')}): Make a game with \`npm create automata my-game\`, change a file, and check it.

## Docs
- [Docs](${address('/docs/')})
- [Agents and skills](${address('/agents/')})
${written.map((guide) => `- [${guide.title}](${address(`/docs/${guide.slug}/`)}): ${guide.line}`).join('\n')}

## API reference
${API.map((group) => `- [@automataframework/${group.folder}](${address('/api/')}#${group.folder}): ${group.line}`).join('\n')}

## Examples
- [Examples](${address('/')}#examples): ${facts.liveSlugs.length} small games, each showing one thing, with their files on GitHub.

## Proof
- [Proof](${address('/proof/')}): The facts this site is built from, and the proof behind each claim.
- [Full text](https://automataframework.com/llms-full.txt): The reference as one plain page.
`
  const reference = API.map(
    (group) => `## @automataframework/${group.folder}

${group.line}

${group.entries.map((entry) => `- \`${entry.name}\`: ${entry.line}`).join('\n')}`,
  ).join('\n\n')
  return {
    'llms.txt': map,
    'llms-full.txt': `${map}\n---\n\n${written.map(guideText).join('\n\n')}\n\n${reference}\n`,
  }
}
