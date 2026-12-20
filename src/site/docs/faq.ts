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
      'Yes. The starter uses MIT packages. You can change the code and sell a game. Keep the copyright and permission notices with copies or substantial parts of the software. The optional art package has its own licence.',
    ],
  },
  {
    id: 'today',
    short: 'Games and editors',
    title: 'What can I make today?',
    paragraphs: [
      'You can build a 2D game with menus, saves, replays and local or online play. This is a preview, so file formats may change.',
      'Being built — 3D games are planned after the core game systems.',
      'Being built — the browser editors are still in development. For now, change the game in code or edit its JSON files.',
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
      `Run ${command('check')} in the game folder. Follow “Framework on GitHub” in the footer and open an issue. Include the steps to repeat the problem and remove private details from any output.`,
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
