import facts from '../../facts/facts.json' with { type: 'json' }
import type { Section } from './guides.ts'

export const mobile: Section[] = [
  {
    paragraphs: [
      'Try playing with your thumbs. Can you reach the jump button and still see where you’ll land? The shell handles the controls and the page around the game.',
    ],
  },
  {
    id: 'turn',
    short: 'Turning the screen',
    title: 'Turn the phone while you play',
    paragraphs: [
      'The shell fits the game to the space left when the screen turns. It keeps the part that must stay visible inside the safe area, clear of screen cutouts. On an upright phone it leaves room above the touch controls when the picture fits.',
      'Try both ways round. Watch the edges of the play area and check that your thumb doesn’t cover a goal.',
    ],
  },
  {
    id: 'controls',
    short: 'Change a button',
    title: 'Make a move easier to reach',
    paragraphs: [
      'Players can change any button. Try assigning jump to a different key or gamepad button. On a touch screen, move the controls or make them larger. Slow the game down if a move needs more time.',
      'To let the stick start where the thumb lands on its half of the screen, set touchStick to floating. Leave it out to keep the stick in place.',
    ],
    panelTitle: 'public/config/controls.json (excerpt)',
    panel: ['"kind": "controls", "touchStick": "floating",'],
  },
  {
    id: 'reading',
    short: 'Colours and letters',
    title: 'Make the words easier to read',
    paragraphs: [
      'Try higher contrast if the colours blend together. Increase the text size or choose the readable font if the game includes it. Check subtitles against a busy part of the picture.',
      `The shell offers ${facts.languages.length} languages. Keep your game’s words in messages/ and try each language in a narrow menu.`,
    ],
    items: facts.languages.map(
      (code) => new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code,
    ),
  },
]
