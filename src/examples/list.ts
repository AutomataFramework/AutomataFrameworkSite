// The examples the site shows: only ones that exist in AutomataFrameworkExamples on `main` today, in the order of the
// roadmap's steps, grouped as the owner's mockup groups them (Start here: steps 1 to 3; Menus and screens: 4 to 10a;
// Multiplayer: 10b; 2D: 11 to 13; 3D: 15 to 20; Sample games: 14 and 21). Each step adds its example here and its page
// under `examples/<slug>/`, so the block never falls behind.

/**
 * Where the examples play: the Examples repo's preview Worker, which every merge to its `main` deploys. The site frames
 * each example from here (the safety header allows this one address on the pages that show one).
 */
export const EXAMPLES_HOST = 'https://automata-examples-preview.ruken-beta.workers.dev'

/** Where each example's files are read. */
const FILES = 'https://github.com/AutomataFramework/AutomataFrameworkExamples/tree/main/examples'

export interface Example {
  /** Its address on the site, `/examples/<slug>/`, and its folder on the examples Worker. */
  phoneFrame: 'picture' | 'tall'
  slug: string
  /** Its folder in the Examples repo, under `examples/`. */
  folder: string
  name: string
  /** One plain line: what you see when you open it. */
  line: string
  /** What to ask an AI for after playing it: a small change to the 2D starter. */
  remix: string
  /** Reserve room in the frame for controls alongside or below the game. */
  pane?: true
  twoWindows?: true
}

export interface Group {
  label: string
  examples: Example[]
}

export const GROUPS: Group[] = [
  {
    label: 'Start here',
    examples: [
      {
        phoneFrame: 'picture',
        slug: 'page-around-the-game',
        folder: 'core/page-around-the-game',
        name: 'The page around the game',
        line: 'Everything a player meets around a game: pick a language, then the menu, pause, settings and the sound mixer. Inside, three dots bounce.',
        remix: 'give the game a title screen with my own words and colors.',
      },
      {
        phoneFrame: 'picture',
        slug: 'open-a-window',
        folder: 'core/open-a-window',
        name: 'Open a window',
        line: 'The smallest game: a window that plays by itself. Three balls bounce and the seconds count up.',
        remix: 'add three balls that bounce around the square while I play.',
      },
      {
        phoneFrame: 'tall',
        slug: 'move-with-anything',
        folder: 'core/move-with-anything',
        name: 'Move with anything',
        line: 'Move a square with a finger, a gamepad, the keys, the mouse or a trackpad. Change any button in Controls.',
        remix: 'let me play it with a finger, the arrow keys or a gamepad.',
      },
    ],
  },
  {
    label: 'Menus and screens',
    examples: [
      {
        phoneFrame: 'tall',
        slug: 'settings-for-everyone',
        folder: 'core/settings-for-everyone',
        name: 'Settings for everyone',
        line: 'Walk, jump and run, then make it yours: change any key, pick easier controls, colours for eyes that mix them up, and letters that are easier to read.',
        remix: 'add a jump button and let players change its key.',
      },
      {
        phoneFrame: 'picture',
        slug: 'save-and-come-back',
        folder: 'core/save-and-come-back',
        name: 'Save and come back',
        line: 'Collect stars, then close the page and come back: the game kept your play. Keep a few saves of your own from pause.',
        remix: 'fill it with stars that stay collected when I close the page and come back.',
      },
      {
        phoneFrame: 'picture',
        slug: 'music-and-sounds',
        folder: 'core/music-and-sounds',
        name: 'Music and sounds',
        line: 'Walk from the garden into the cave and hear the music change. Stars chime. Turn each kind of sound up or down in Sound.',
        remix: 'add a cave where the music changes when I walk in.',
      },
      {
        phoneFrame: 'picture',
        slug: 'say-hello',
        folder: 'core/say-hello',
        name: 'Say hello',
        line: 'Pick from six languages and every word changes, even in the middle of a game. Walk the square to collect the stars.',
        remix: 'add Spanish and Japanese for every word in the game.',
      },
      {
        phoneFrame: 'tall',
        slug: 'record-and-replay',
        folder: 'core/record-and-replay',
        name: 'Record and replay',
        line: 'Walk through three gates to the flag, then watch your round again: pause it, jump anywhere, or play it slow or fast.',
        remix: 'add three gates to walk through, then save a test play that reaches the last one.',
      },
      {
        phoneFrame: 'tall',
        slug: 'change-it-live',
        folder: 'core/change-it-live',
        pane: true,
        name: 'Change it live',
        line: 'Pick a level from the list, or type in its file, and the game changes as you play. A mistake shows which line it is on.',
        remix: 'add three levels in files of their own that I can switch between.',
      },
      {
        phoneFrame: 'tall',
        slug: 'one-more-episode',
        folder: 'core/one-more-episode',
        pane: true,
        name: 'One more episode',
        line: 'Play Morning, then Night, and your stars come with you. Switch editions to see what each one gets, or break a save and take the one before it.',
        remix: 'add a night level that opens after the first one and keeps my score.',
      },
      {
        phoneFrame: 'tall',
        slug: 'wide-world',
        folder: 'core/wide-world',
        name: 'Wide world',
        line: 'The game fills whatever screen it gets. Turn your phone or stretch the window to see more of the world, and press Lines to see the part every screen shows.',
        remix: 'make the world wider than the screen and let the picture follow the player.',
      },
      {
        phoneFrame: 'picture',
        slug: 'game-rules',
        folder: 'core/game-rules',
        name: 'Game rules',
        line: 'Walk to the key, bell and gate to see which rule wins. Save after opening the gate, then load your save. Rules that run once won’t run again.',
        remix: 'add a key and a locked gate that only opens when I have the key.',
      },
      {
        phoneFrame: 'tall',
        slug: 'little-helpers',
        folder: 'core/little-helpers',
        name: 'Little helpers',
        line: 'Hold to open a chest, switch actions near a signpost, dash past a spike and watch the timers, state stacks, heart count and nearby hints work together.',
        remix: 'add a chest that opens when I hold a button next to it.',
      },
    ],
  },
  {
    label: 'Multiplayer',
    examples: [
      {
        phoneFrame: 'tall',
        slug: 'play-together',
        folder: 'core/play-together',
        name: 'Play together',
        line: 'Race to the golden star with up to three friends on one screen. The first to reach it scores a point.',
        remix: 'let two players race to the yellow square on one screen.',
      },
      {
        phoneFrame: 'tall',
        slug: 'play-online',
        folder: 'core/play-online',
        twoWindows: true,
        name: 'Play online',
        line: 'Two windows of the same game, joined inside this page. Make a room in one and join it in the other. Nothing leaves your browser.',
        remix: 'let a friend join my game with a room code.',
      },
    ],
  },
]

/** Every example, in the order the list shows them. */
export const EXAMPLES: Example[] = GROUPS.flatMap((group) => group.examples)

/** Where an example plays full screen. */
export const playAddress = (example: Example): string => `${EXAMPLES_HOST}/${example.slug}/`

/** Where an example's files are. */
export const filesAddress = (example: Example): string => `${FILES}/${example.folder}`
