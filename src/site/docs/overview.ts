import { CLAIMS } from '../../facts/claims.ts'
import facts from '../../facts/facts.json' with { type: 'json' }
import type { Section } from './guides.ts'
export const overview: Section[] = [
  {
    paragraphs: [
      'A game made with Automata is a folder of small files, so you and your AI can change one part and leave the rest alone. It is a preview, so formats may change.',
    ],
  },
  {
    id: 'made-of',
    title: 'The files in a game folder',
    short: 'The files',
    paragraphs: [
      'A game is a folder of small files with plain names. One file lists the rest, so nothing loads by surprise.',
    ],
    blocks: [
      {
        kind: 'panel',
        title: 'my-game/',
        language: 'listing',
        lines: [
          'public/automata.json   # every file the game loads',
          'public/config/         # controls and the page around',
          'public/screens/        # menus, their flow, the HUD',
          'public/content/        # levels and the game’s data',
          'messages/              # words, one file a language',
          'src/                   # code: things and rules',
          'AGENTS.md              # the guide your AI reads first',
        ],
      },
    ],
  },
  {
    id: 'code-or-json',
    title: 'Code or JSON, the same game',
    short: 'Code or JSON',
    paragraphs: [
      'Every feature works in code alone, without an editor. The same data can go in hand-written JSON files, and the game plays the same way. Keep behaviour in code. Keep what someone may want to change, like levels, screens and words, in files.',
    ],
  },
  {
    id: 'same-inputs',
    title: 'The same inputs, the same game',
    short: 'The same inputs',
    paragraphs: [
      'The core runs in plain Node, with no drawing and no clock. Game time advances in ticks, and random numbers come from a seed. So a recorded round can be replayed after any change, and it must end the same way.',
    ],
  },
  {
    id: 'built-in',
    title: 'What comes built in',
    short: 'What comes built in',
    items: [
      'Saves, menus, pause and settings.',
      'Touch, gamepad, keyboard and mouse, with buttons a player can change.',
      `${facts.languages.length} languages for the menus.`,
      ...CLAIMS.filter((claim) => claim.state === 'works' && claim.proof === 'plays-together').map(
        (claim) => claim.line,
      ),
      'Extensions a game opts into by name, such as health, items and maps.',
    ],
  },
  {
    id: 'stands',
    title: 'Where it stands',
    short: 'Where it stands',
    paragraphs: [
      'You can make and share a 2D game today. The 3D starter works in the repository, and its packages are not on npm yet. Automata Studio, a desktop app for editing the same files, is being built.',
    ],
  },
]
