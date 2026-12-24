import { CLAIMS } from '../../facts/claims.ts'
import facts from '../../facts/facts.json' with { type: 'json' }
import type { Section } from './guides.ts'

export const capabilities: Section[] = [
  {
    paragraphs: [
      'Deciding what to ship? Check what players can use today and which licences go with the packages in your game.',
    ],
  },
  {
    id: 'works',
    short: 'Works today',
    title: 'What works today?',
    paragraphs: ['You can make a 2D game now. The framework is in preview and formats may change.'],
    items: CLAIMS.filter((claim) => claim.state === 'works').map((claim) => claim.line),
  },
  {
    id: 'building',
    short: 'Being built',
    title: 'What is still being built?',
    items: CLAIMS.filter((claim) => claim.state === 'building').map((claim) => claim.line),
  },
  {
    id: 'mit',
    short: 'MIT terms',
    title: 'What does MIT let me do?',
    paragraphs: [
      'Every package below is MIT. You can use, copy, change and distribute the software and its documentation. You can sell copies and grant others permission to use them.',
      'Include the copyright and permission notices with copies or substantial portions of the software. The licence gives no warranty.',
    ],
    blocks: [
      {
        kind: 'panel',
        title: 'Licences from package.json',
        language: 'listing',
        lines: facts.packages.map((pkg) => `${pkg.name.padEnd(32)} ${pkg.license}`),
      },
    ],
  },
]
