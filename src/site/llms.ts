import type { SiteFacts } from '../facts/site-facts.ts'
import { API } from './api-list.ts'
import { written } from './docs/guides.ts'
import { FIRST, guideText } from './docs/render.ts'
import { ROUTES } from './routes.ts'
import { CREATE, PREVIEW_NOTE } from './starter.ts'

const SITE = 'https://automataframework.com'
/** A line of the map for one page, in the page's own words. A page that is in no list stops the build. */
function line(path: string) {
  const listed = ROUTES.find((route) => route.path === path)?.listed
  if (!listed) throw Error(`Missing page ${path}`)
  return `- [${listed.title}](${SITE}${path}): ${listed.detail}`
}
export function plainText(facts: SiteFacts) {
  const map = `# Automata Framework

> A free, open source kit for making web games with Claude, ChatGPT, and Gemini. A game is small files with plain names, and the same inputs always give the same game. ${PREVIEW_NOTE}

## Start
- Make a game: \`${CREATE}\`. Then read AGENTS.md in the new folder. The 3D starter is not on npm yet.
${['/docs/', '/start/'].map(line).join('\n')}

## Guides
${written.map((guide) => line(`/docs/${guide.slug}/`)).join('\n')}

## Pages
${['/', '/agents/', '/studio/', '/architecture/', '/proof/'].map(line).join('\n')}

## Demos
- [Play Demos](${SITE}/examples/): ${facts.liveSlugs.length} small games, each showing one thing, with their files on GitHub.
${facts.liveSlugs.map((slug) => line(`/examples/${slug}/`)).join('\n')}

## API reference
${API.map((group) => `- [@automataframework/${group.folder}](${SITE}/api/#${group.folder}): ${group.line}`).join('\n')}

## Everything on one page
- [Full text](${SITE}/llms-full.txt): The guides and the reference as one plain page.
`
  const reference = API.map(
    (group) => `## @automataframework/${group.folder}

${group.line}

${group.entries.map((entry) => `- \`${entry.name}\`: ${entry.line}`).join('\n')}`,
  ).join('\n\n')
  return {
    'llms.txt': map,
    'llms-full.txt': `${map}\n---\n\n${[FIRST, ...written].map(guideText).join('\n\n')}\n\n${reference}\n`,
  }
}
