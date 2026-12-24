import type { Facts } from '../facts/facts.ts'

interface ApiGroup {
  folder: string
  line: string
  entries: { name: string; line: string; path?: string }[]
}
export const API: ApiGroup[] = [
  {
    folder: 'core',
    line: 'What a game’s update uses: the tick, input, content files and their schemas. Runs in plain Node.',
    entries: [
      { name: 'defineGame', line: 'Names a game’s shared state, its rules and how it draws.' },
      { name: 'loadGame', line: 'Reads the files a game lists and checks each one against its kind.' },
      { name: 'step', line: 'Moves the game on by one tick. There are 60 in a second.' },
      { name: 'content', line: 'Looks up a loaded content file by its id.' },
      { name: 'isDown', line: 'True while an action is held this tick.' },
      { name: 'wasPressed', line: 'True only on the tick an action went down.' },
      { name: 'takePress', line: 'True once per press, when the game can act on it.' },
      { name: 'heldTicks', line: 'How many ticks an action has been down.' },
      { name: 'stick', line: 'A stick’s push as [x, y], each from -1 to 1.' },
      { name: 'random', line: 'A seeded random number, so a replay rolls the same.' },
      { name: 'hashState', line: 'One hash of the whole game, to compare two runs.' },
      { name: 'recordPlay', line: 'Saves a play as the inputs that made it.' },
      { name: 'replayPlay', line: 'Runs a saved play again and says how it ended.' },
      { name: 'createSaves', line: 'Checkpoints and save slots for a game.' },
      { name: 'playSound', line: 'Asks for a sound. The page plays it.' },
      { name: 'notice', line: 'A short counted message, such as a pickup.' },
      { name: 'tween', line: 'Moves a number from one value to another over ticks.' },
      { name: 'stateMachine', line: 'A small machine of named states.' },
      { name: 'createRollbackSession', line: 'Online play that corrects late inputs.' },
    ],
  },
  {
    folder: '2d',
    line: 'Drawing for 2D games. Draw calls are immediate: call them from draw.',
    entries: [
      { name: 'module2D', line: 'Adds 2D drawing to a game. List it in defineGame.' },
      { name: 'clear2D', line: 'Fills the frame with one colour.' },
      { name: 'screenSize', line: 'The game’s size, [width, height].' },
      { name: 'view2D', line: 'What this screen shows, in the game’s own pixels.' },
      { name: 'uncoveredView2D', line: 'The largest clear rectangle, free of controls and notches.' },
      { name: 'drawRect2D', line: 'Draws a rectangle.' },
      { name: 'drawCircle2D', line: 'Draws a circle.' },
      { name: 'drawLine2D', line: 'Draws a line.' },
      { name: 'drawSprite2D', line: 'Draws a picture.' },
      { name: 'drawText2D', line: 'Draws words on the canvas.' },
      { name: 'drawEntities2D', line: 'Draws every thing that has a position and a shape.' },
      { name: 'frameStats', line: 'How long recent frames took.' },
    ],
  },
  {
    folder: 'shell',
    line: 'The page around a game: splash, menus, pause, end screens and the HUD, drawn from content files.',
    entries: [
      { name: 'startGame', line: 'Starts a game inside the shell.' },
      { name: 'hudSchemaWith', line: 'The HUD file’s shape, with an extension’s pieces added.' },
      { name: 'selectSchemaWith', line: 'The Select menu’s shape, with an extension’s tabs added.' },
      { name: 'playerColours', line: 'The colours that tell players apart.' },
      { name: 'shellKindsWith', line: 'Checks the same files without a page. From /kinds.', path: './kinds' },
      {
        name: 'getHost',
        line: 'Reads the game and sends commands from an extension’s UI. From /kit.',
        path: './kit',
      },
      {
        name: 'automata',
        line: 'The Vite plugin that brings in a game’s words. From /vite.',
        path: './vite',
      },
    ],
  },
  {
    folder: 'rooms',
    line: 'A room relay for online play with friends, and a same-browser demo. It never runs the game.',
    entries: [
      { name: 'startRoomServer', line: 'Starts a relay. Friends share a four-character code.' },
      { name: 'clientMessage', line: 'The shape of what a game sends. From /protocol.', path: './protocol' },
      {
        name: 'serverMessage',
        line: 'The shape of what the relay sends. From /protocol.',
        path: './protocol',
      },
      {
        name: 'RoomPort',
        line: 'The type a game talks to a room through. From /protocol.',
        path: './protocol',
      },
    ],
  },
  {
    folder: 'tools',
    line: 'The automata command. Each one is also an MCP tool an agent can call.',
    entries: [
      {
        name: 'automata check',
        line: 'Finds mistakes and says how to fix each. Add --fix to put the skills back.',
      },
      { name: 'automata play', line: 'Tries inputs without a screen.' },
      { name: 'automata record', line: 'Saves a play before rules change.' },
      { name: 'automata replay', line: 'Says which saved plays now end differently.' },
      { name: 'automata content', line: 'Lists each file, its kind and its shape.' },
      { name: 'automata shot', line: 'Saves a picture of the built game.' },
      { name: 'automata bake', line: 'Builds the 3D figures from their recipes.' },
      { name: 'automata smooth', line: 'Measures frames in the built game.' },
      { name: 'automata link', line: 'Puts the game on a public link. Only on request.' },
    ],
  },
]
export function checkApi(facts: Facts) {
  for (const group of API) {
    const packageName = `@automataframework/${group.folder}`
    const source = facts.packages.find((item) => item.name === packageName)
    for (const { name, path = '.' } of group.entries) {
      if (group.folder === 'tools') {
        if (
          !source?.bin.includes('automata') ||
          !facts.commands.some((command) => name === `automata ${command}`)
        )
          throw Error(`The starter does not provide "${name}".`)
        continue
      }
      const entry = source?.entries.find((item) => item.path === path)
      const address = packageName + path.slice(1)
      if (!entry?.atCommit.includes(name))
        throw Error(`The API page names "${name}", which ${address} does not make public.`)
      const version = facts.sources.npm[packageName]?.version
      if (!version || !entry.published.includes(name))
        throw Error(
          `The API page names "${name}", which is at the recorded commit but is missing from ${address} ${version ?? '(unpublished)'}.`,
        )
    }
  }
}
