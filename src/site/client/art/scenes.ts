import {
  box,
  type Colour,
  figure,
  helvetia,
  night,
  olympic,
  type Point,
  random,
  type Splat,
  salvia,
  vandar,
  white,
} from './shapes.ts'

export interface Line {
  points: Point[]
  colour: Colour
  alpha: number
  dash?: number[]
  closed?: true
  /** An arrow of the move handle: thicker, with a block at its end. */
  handle?: true
}
export interface Scene {
  splats: Splat[]
  pools: { x: number; z: number; radius: number; strength: number; colour: Colour }[]
  lines: Line[]
}

export const CAMERA = { turn: 0.3, tilt: 0.27, distance: 5.3, target: [0.2, 0.8, -0.1] as Point }
const COIN: Point = [1.3, 0.44, -0.55]

const pool = (colour: Colour) => (x: number, z: number, radius: number, strength: number) => ({
  x,
  z,
  radius,
  strength,
  colour,
})
const shadow = pool(night)
const glow = pool(olympic)

/** The yard of the 3D starter: the player on the way to the coin. */
function yard(): Scene {
  const next = random(71288)
  const splats: Splat[] = []
  figure(splats, next, [-1, 0.75], 0.95, 1.7)
  box(splats, next, COIN, [0.42, 0.42, 0.42], 0.5, 2200, olympic, 0.042)
  box(splats, next, [2.9, 0.32, -2.6], [0.8, 0.32, 0.5], -0.2, 1500, helvetia, 0.055)
  box(splats, next, [-2.9, 0.55, -2.3], [0.5, 0.55, 0.5], 0.3, 1500, helvetia, 0.055)
  box(splats, next, [0.2, 0.2, -4.2], [2.6, 0.2, 0.14], 0, 1700, vandar, 0.06)
  return {
    splats,
    pools: [
      shadow(-1, 0.75, 0.62, 0.6),
      glow(1.3, -0.55, 1.5, 0.55),
      shadow(2.9, -2.6, 1.1, 0.4),
      shadow(-2.9, -2.3, 0.9, 0.4),
    ],
    lines: [
      {
        points: [
          [-1, 0.01, 0.75],
          [1.3, 0.01, -0.55],
        ],
        colour: white,
        alpha: 0.75,
        dash: [5, 6],
      },
    ],
  }
}

/** The same yard in the editor: the coin is picked, with a box around it and a handle to move it. */
function studio(): Scene {
  const scene = yard()
  const [x, y, z] = COIN
  const half = 0.56
  const corners: [number, number][] = [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
  ]
  const dashed = { colour: white, alpha: 0.8, dash: [3, 4] }
  const handle = (to: Point, colour: Colour): Line => ({ points: [COIN, to], colour, alpha: 1, handle: true })
  for (const height of [0.01, 0.95])
    scene.lines.push({
      ...dashed,
      closed: true,
      points: corners.map(([left, near]): Point => [left, height, near]),
    })
  for (const [left, near] of corners)
    scene.lines.push({
      ...dashed,
      points: [
        [left, 0.01, near],
        [left, 0.95, near],
      ],
    })
  scene.lines.push(
    handle([x + 0.9, y, z], white),
    handle([x, y + 1.2, z], salvia),
    handle([x, y, z + 1.25], olympic),
  )
  return scene
}

export const SCENES: Record<string, () => Scene> = { starter3d: yard, studio }
