import { CLAIMS } from '../../facts/claims.ts'
import facts from '../../facts/facts.json' with { type: 'json' }
import type { Section } from './guides.ts'
export const overview: Section[] = [
  {
    paragraphs: [
      'Automata Framework is a small, agent-first framework for web games. It is a preview, so formats may change.',
    ],
  },
  {
    id: 'made-of',
    title: 'What a game is made of',
    short: 'What a game is made of',
    paragraphs: [
      'A game is a folder of small files with plain names. One file lists the rest, so nothing loads by surprise.',
    ],
    panel: [
      'public/automata.json   # every file the game loads',
      'public/config/         # controls and the page around',
      'public/screens/        # menus, their flow, the HUD',
      'public/content/        # levels and the game’s data',
      'messages/              # words, one file a language',
      'src/                   # code: things and rules',
      'AGENTS.md              # your rules for helpers',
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
    paragraphs: [],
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
      'Work is on the core game systems now. The 2D packages are available, with further 2D work on hold. Being built — browser editors and support for 3D games.',
    ],
  },
]
