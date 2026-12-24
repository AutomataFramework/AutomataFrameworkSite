export const NEXT_TAG = '<span class="next-tag">next</span>'

interface Decision {
  title: string
  decision: string
  why: string
  cost: string
}
export const DECISIONS: Decision[] = [
  {
    title: 'A pure-data, deterministic 60 Hz simulation on koota',
    decision:
      'Game state lives in a <code>koota</code> world and advances in fixed 60 Hz steps. There is no ambient state. Clocks and random seeds are injected, and a game definition imports cleanly in Node.',
    why: 'The same inputs produce the same tick hash. That makes a run something you can record, roll back and replay, and it lets simulation tests run with no GPU and no browser loaded.',
    cost: "Game rules can't call <code>Date.now()</code> or <code>Math.random()</code>. Anything that wants the display's frame rate has to live in the draw step, outside game state.",
  },
  {
    title: `One renderer for 2D and 3D on three.js ${NEXT_TAG}`,
    decision:
      'Retire the Pixi.js 2D renderer and the in-house WebGPU and WebGL2 3D backends. Draw everything through <code>THREE.WebGPURenderer</code> and TSL at <code>three</code> <code>0.188.0</code>.',
    why: "Sprites and meshes share one depth buffer and one lifecycle. The WebGPU to WebGL2 fallback becomes three's job, and we stop maintaining two sets of GPU code.",
    cost: "We give up a renderer we control end to end and take on three's release cadence. The spike is merged, but today's packages still ship the old backends.",
  },
  {
    title: 'Schema-validated canonical JSON for content',
    decision:
      'Scenes, screens, controls and configs are plain JSON files in the repository. <code>zod</code> schemas describe every one of them, and <code>automata check</code> validates the lot.',
    why: 'Changes show up as readable git diffs. An AI editor can change a file without a special tool, and Studio can edit the same files with no runtime dependency on it.',
    cost: `JSON is wordy and has no comments. Baked figures and light still sit beside it as generated files. Structured <code>AtomicOp</code> edits are ${NEXT_TAG}, so today an edit is a plain file write.`,
  },
  {
    title: 'Every CLI command is also a local MCP tool',
    decision:
      'The nine builtins are each defined once, with one <code>zod</code> input schema. The same definition is exposed as an <code>automata</code> command and as a tool on a local stdio MCP server.',
    why: 'A person and a coding agent get the same inputs and the same plain-English output. Nothing is hosted, and there is no key to manage.',
    cost: 'It is stdio only, so there is no remote server. Screenshots and replays need a local headless Chromium through <code>playwright-core</code>.',
  },
  {
    title: 'Procedural Gaussian-splat characters and offline baked light',
    decision:
      'Characters are generated as Gaussian splats by <code>automata bake</code>. Lighting is baked ahead of time into compact light fields that the Modern look samples.',
    why: "The expensive work happens once on the developer's machine, which keeps the per-frame cost low enough for phone browsers to aim at 60 fps.",
    cost: `A bake step sits in the build, and baked light doesn't follow a moving lamp. For multi-bounce light, a Rust baker is being trialled. If the <a href="#spike">spike</a> fails, today's TypeScript baker stays.`,
  },
  {
    title: 'Layered MIT packages and a strict open-core split',
    decision:
      'The framework is a set of MIT packages with one-way imports and line budgets. Studio is a separate commercial app that reads and writes the same git-tracked JSON.',
    why: 'A game built on the framework runs with Studio absent. Nothing in the runtime knows Studio exists, so there is no project file to lose and no feature held back.',
    cost: "More packages to version and publish together. Studio can never keep state the framework can't read, which rules out some editor conveniences.",
  },
]
