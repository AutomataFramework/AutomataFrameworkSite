import facts from '../../facts/facts.json' with { type: 'json' }
import { command } from './checked.ts'
import type { Section } from './guides.ts'

export const faq: Section[] = [
  { paragraphs: ['Start here if you’re deciding whether to use Automata for a web game.'] },
  {
    id: 'cost',
    short: 'Cost and shipping',
    title: 'Is it free? Can I sell my game?',
    paragraphs: [
      'Yes. Every package is under the MIT License, so you can change the code and sell a game. Keep the copyright and permission notices with copies or substantial parts of the software.',
    ],
  },
  {
    id: 'today',
    short: 'Games and editors',
    title: 'What can I make today?',
    paragraphs: [
      'You can build a 2D game with menus, saves, replays and local or online play. This is a preview, so file formats may change.',
      'The 3D starter works in the repository. You can make a new 3D game from the command line once its packages are on npm.',
      'Automata Studio is being built. For now, ask your AI for a change, or edit the JSON files and the code yourself.',
    ],
  },
  {
    id: 'browsers',
    short: 'Browsers',
    title: 'Which browsers get tested?',
    paragraphs: [
      `The framework tests use ${facts.frameworkEngines.filter((name) => name !== 'Node').join(' and ')} as browser engines. The site also tests examples in Firefox. Try your own game on the devices your players use.`,
    ],
  },
  {
    id: 'report',
    short: 'Report a problem',
    title: 'How do I report a problem?',
    paragraphs: [
      `Run ${command('check')} in the game folder. Follow the GitHub link in the footer and open an issue. Include the steps to repeat the problem and remove private details from any output.`,
    ],
    panelTitle: 'Framework issues',
    panel: [
      'Game version or starter package version:',
      'Browser and device:',
      'Steps to repeat:',
      'Expected result:',
      'Actual result:',
    ],
  },
]
