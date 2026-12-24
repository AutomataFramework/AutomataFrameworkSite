/** Every tool the starter gives an AI, in the order the pages list them. The one that publishes comes last. */
export const tools = [
  { command: 'check', tool: 'check_game', plain: 'looks for mistakes' },
  { command: 'play', tool: 'play_game', plain: 'tries a move in the game' },
  { command: 'shot', tool: 'take_screenshot', plain: 'takes a picture' },
  { command: 'record', tool: 'record_play', plain: 'saves a test play' },
  { command: 'replay', tool: 'replay_plays', plain: 'runs saved test plays again' },
  { command: 'content', tool: 'list_content', plain: 'lists what the game is made of' },
  { command: 'bake', tool: 'bake_figures', plain: 'builds the 3D characters' },
  { command: 'smooth', tool: 'check_smoothness', plain: 'checks that it runs smoothly' },
  { command: 'link', tool: 'make_link', plain: 'puts the game on a web link' },
] as const
