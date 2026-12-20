import facts from '../../facts/facts.json' with { type: 'json' }
import { api, command } from './checked.ts'
import type { Section } from './guides.ts'

export const replay: Section[] = [
  {
    paragraphs: [
      'Did a change to walking speed put a key out of reach? Save the walk before you edit the rules. Then try that exact walk again.',
    ],
  },
  {
    id: 'tick',
    short: 'Tick and seed',
    title: 'Why the same walk ends the same way',
    paragraphs: [
      `A tick is a step in game time. On each tick, ${api('step')} applies the player’s inputs and runs the rules. The core can do this without drawing a picture or reading a clock.`,
      `A seed is the starting value for ${api('random')}. Start with the same seed and it gives the same sequence of numbers. Keep the game, starting players and inputs alike too, and even a random drop lands in the same place.`,
    ],
  },
  {
    id: 'record',
    short: 'Save a walk',
    title: 'Record a walk in the starter',
    paragraphs: [
      'In the game folder, run the first line before the edit. The input says how many ticks to push the stick and in which direction. Here the player walks right. Run the last line after the edit.',
      `${api('recordPlay')} keeps the seed, players, inputs and ending. The record command writes the play to plays/walk.json.`,
    ],
    panelTitle: 'Terminal in the game folder',
    panel: [
      `$ ${command('record')} -- --name walk --inputs '[[80,{"sticks":{"move":[1,0]}}]]'`,
      `$ ${command('replay')}`,
    ],
  },
  {
    id: 'compare',
    short: 'Compare endings',
    title: 'What counts as a match?',
    paragraphs: [
      `Replay tries every saved play. For each run, ${api('replayPlay')} compares the last tick and a hash, a short value that ${api('hashState')} makes from the game state. A score can match even when the player stopped in a different place.`,
      'If the ending changed, check the saved walk against the rule you edited before replacing the recording.',
      `The framework checks run in ${facts.frameworkEngines.join(', ')}. Try the Record and replay example to see a round play back.`,
    ],
  },
]
