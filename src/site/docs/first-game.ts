import { CREATE, CREATE_BUN, CREATE_PNPM, DOCS_PROMPT } from '../starter.ts'
import type { Section } from './guides.ts'

function byHand(create: string, runner: string) {
  const commands = [create, 'cd my-game', `${runner} install`, `${runner} run dev`]
  return {
    title: runner,
    lines: commands.map((command) => `$ ${command}`),
    copied: commands.join('\n'),
    copyLabel: `Copy ${runner} commands`,
  }
}

const TRY =
  'Move the first coin closer to where the player starts. Then check the game and show me a screenshot at phone size.'

export const firstGame: Section[] = [
  {
    id: 'setup',
    title: 'Let your AI set it up',
    blocks: [
      {
        kind: 'words',
        words:
          'Open Claude, ChatGPT, or Gemini in an empty folder. Then paste this in and give it a minute while it downloads the starter game and gets it ready to play.',
      },
      {
        kind: 'tabs',
        name: 'set-up',
        label: 'Ways to make a game',
        tabs: [
          {
            title: 'Claude / ChatGPT / Gemini',
            language: 'prompt',
            lines: [DOCS_PROMPT],
            copied: DOCS_PROMPT,
            copyLabel: 'Copy the prompt',
          },
          byHand(CREATE, 'npm'),
          byHand(CREATE_PNPM, 'pnpm'),
          byHand(CREATE_BUN, 'bun'),
        ],
      },
      {
        kind: 'note',
        mark: 'info',
        title: 'Which app do I need?',
        words:
          "The kind that can edit files and run commands on your computer. That's Claude Code, Codex if you use ChatGPT, or Gemini CLI. Cursor works too. You also need Node 24 or newer.",
      },
      {
        kind: 'note',
        mark: 'warn',
        title: 'Looking for 3D?',
        words:
          "This makes the 2D starter. The 3D starter is built, but its packages aren't on npm yet. It is a preview, so formats may change.",
      },
    ],
  },
  {
    id: 'play',
    title: 'Play it on your laptop or phone',
    blocks: [
      {
        kind: 'words',
        words:
          'When setup is done you get a link. Open it, then walk the white square onto the yellow one with the arrow keys or the left stick. Three times and you win.',
      },
      { kind: 'panel', title: 'Terminal', lines: ['$ npm run dev', '  Local    http://localhost:5173'] },
      {
        kind: 'note',
        mark: 'warn',
        title: 'Want it on your phone?',
        words:
          "Ask your AI to put the game on a link, then open that link on your phone. The link is public and so is the project behind it, so look at what's in the folder first.",
      },
    ],
  },
  {
    id: 'change',
    title: 'Ask your AI for a change',
    blocks: [
      { kind: 'words', words: "Say what you want in plain words. Here's one to try first." },
      { kind: 'panel', title: 'Try this', language: 'prompt', lines: [TRY], copied: TRY },
      {
        kind: 'words',
        words:
          "Your AI changes one small file and then checks its own work, so you'll see something like this scroll past in the chat.",
      },
      {
        kind: 'panel',
        title: 'In the chat',
        lines: [
          '→ check_game {}',
          '← All good. The game is ready to play.',
          '',
          '→ take_screenshot { "size": "phone" }',
          '← Saved a picture of the game on a phone as shots/phone-0.png.',
        ],
      },
      {
        kind: 'words',
        words: "If the check finds a mistake, your AI reads what's wrong and fixes it before it answers you.",
      },
    ],
  },
  {
    id: 'next',
    title: 'Where to go next',
    blocks: [
      {
        kind: 'links',
        links: [
          { small: 'Play Demos', words: 'Find a game to remix', to: '/examples/' },
          { small: 'How AI Uses It', words: 'See what your AI checks', to: '/agents/' },
          { small: 'Get started', words: 'Share a link with friends', to: '/start/#share' },
          { small: 'Under the hood', words: "How it's built, for engineers", to: '/architecture/' },
        ],
      },
    ],
  },
]
