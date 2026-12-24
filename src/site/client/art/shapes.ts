/** Everything here is seeded, so the same scene always draws the same picture. */
export type Colour = readonly [number, number, number]
export type Point = [number, number, number]
export type Random = () => number

export const night: Colour = [0, 3, 24]
export const deep: Colour = [0, 8, 49]
export const tyrian: Colour = [13, 43, 82]
export const vandar: Colour = [0, 62, 131]
export const helvetia: Colour = [0, 87, 186]
export const olympic: Colour = [79, 143, 230]
export const salvia: Colour = [150, 191, 230]
export const line: Colour = [214, 228, 243]
export const white: Colour = [255, 255, 255]
export const gold: Colour = [255, 210, 63]

export const TURN = Math.PI * 2

/** One soft dab of paint in space. */
export interface Splat {
  at: Point
  size: number
  colour: Colour
  narrow: number
  turn: number
}

export function random(seed: number): Random {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

const unit = ([x, y, z]: Point): Point => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}
const LIGHT = unit([-0.5, 0.78, 0.38])

function direction(next: Random): Point {
  const y = next() * 2 - 1
  const angle = next() * TURN
  const width = Math.sqrt(1 - y * y)
  return [width * Math.cos(angle), y, width * Math.sin(angle)]
}

function shade([red, green, blue]: Colour, normal: Point, next: Random): Colour {
  const lit = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2])
  const light = 0.44 + 0.1 * (normal[1] + 1) + 0.6 * lit + (next() - 0.5) * 0.07
  const bounce = Math.max(0, -normal[1]) * 0.2
  return [
    Math.min(255, red * light + olympic[0] * bounce),
    Math.min(255, green * light + olympic[1] * bounce),
    Math.min(255, blue * light + olympic[2] * bounce),
  ]
}

function dab(out: Splat[], next: Random, at: Point, normal: Point, colour: Colour, size: number) {
  out.push({
    at,
    size: size * (0.6 + next() * 0.75),
    colour: shade(colour, normal, next),
    narrow: 0.62 + next() * 0.38,
    turn: next() * Math.PI,
  })
}

function ball(
  out: Splat[],
  next: Random,
  centre: Point,
  radii: Point,
  count: number,
  colour: Colour,
  size: number,
) {
  for (let index = 0; index < count; index++) {
    const [x, y, z] = direction(next)
    const reach = 0.84 + next() * 0.16
    dab(
      out,
      next,
      [centre[0] + x * radii[0] * reach, centre[1] + y * radii[1] * reach, centre[2] + z * radii[2] * reach],
      unit([x / radii[0], y / radii[1], z / radii[2]]),
      colour,
      size,
    )
  }
}

function limb(
  out: Splat[],
  next: Random,
  from: Point,
  to: Point,
  [wide, thin]: [number, number],
  count: number,
  colour: Colour,
  size: number,
) {
  for (let index = 0; index < count; index++) {
    const along = next()
    const [x, y, z] = direction(next)
    const radius = wide + (thin - wide) * along
    dab(
      out,
      next,
      [
        from[0] + (to[0] - from[0]) * along + x * radius,
        from[1] + (to[1] - from[1]) * along + y * radius,
        from[2] + (to[2] - from[2]) * along + z * radius,
      ],
      [x, y, z],
      colour,
      size,
    )
  }
}

export function box(
  out: Splat[],
  next: Random,
  centre: Point,
  half: Point,
  turn: number,
  count: number,
  colour: Colour,
  size: number,
) {
  const areas: Point = [half[1] * half[2], half[0] * half[2], half[0] * half[1]]
  const total = areas[0] + areas[1] + areas[2]
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  for (let index = 0; index < count; index++) {
    const pick = next() * total
    const axis = pick <= areas[0] ? 0 : pick <= areas[0] + areas[1] ? 1 : 2
    const side = next() < 0.5 ? -1 : 1
    const at: Point = [(next() * 2 - 1) * half[0], (next() * 2 - 1) * half[1], (next() * 2 - 1) * half[2]]
    const normal: Point = [0, 0, 0]
    at[axis] = side * half[axis]
    normal[axis] = side
    dab(
      out,
      next,
      [centre[0] + at[0] * cos + at[2] * sin, centre[1] + at[1], centre[2] - at[0] * sin + at[2] * cos],
      [normal[0] * cos + normal[2] * sin, normal[1], -normal[0] * sin + normal[2] * cos],
      colour,
      size,
    )
  }
}

/** A small wind-up automaton: a round head, a coat, a scarf, and a key in its back. */
export function figure(
  out: Splat[],
  next: Random,
  [left, near]: [number, number],
  turn: number,
  dense: number,
) {
  const local: Splat[] = []
  const many = (count: number) => Math.round(count * dense)
  const size = 0.05
  const swing = 0.16
  ball(local, next, [0, 1.56, 0], [0.21, 0.22, 0.21], many(300), white, size)
  ball(local, next, [0, 1.3, 0.02], [0.19, 0.075, 0.19], many(110), olympic, size * 0.9)
  limb(local, next, [0.12, 1.28, 0.14], [0.2, 1.02, 0.22], [0.045, 0.03], many(50), olympic, size * 0.8)
  ball(local, next, [0, 1, 0], [0.22, 0.31, 0.16], many(330), salvia, size)
  ball(local, next, [0, 0.74, 0], [0.19, 0.12, 0.15], many(120), salvia, size)
  for (const side of [-1, 1]) {
    const hand = -side * swing
    const foot = side * swing * 1.4
    limb(
      local,
      next,
      [side * 0.27, 1.22, 0],
      [side * 0.33, 0.8, hand],
      [0.07, 0.055],
      many(110),
      salvia,
      size * 0.9,
    )
    ball(local, next, [side * 0.33, 0.76, hand], [0.065, 0.065, 0.065], many(36), white, size * 0.8)
    limb(
      local,
      next,
      [side * 0.1, 0.7, 0],
      [side * 0.12, 0.12, foot],
      [0.085, 0.065],
      many(130),
      helvetia,
      size * 0.95,
    )
    ball(local, next, [side * 0.12, 0.06, 0.05 + foot], [0.09, 0.06, 0.15], many(60), vandar, size * 0.9)
  }
  limb(local, next, [0, 1.06, -0.15], [0, 1.06, -0.3], [0.025, 0.025], many(24), line, size * 0.7)
  for (let index = 0; index < many(70); index++) {
    const angle = next() * TURN
    const [x, y, z] = direction(next)
    const at: Point = [
      Math.cos(angle) * 0.1 + x * 0.022,
      1.06 + Math.sin(angle) * 0.1 + y * 0.022,
      -0.38 + z * 0.022,
    ]
    dab(local, next, at, [x, y, z], line, size * 0.7)
  }
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  for (const splat of local) {
    const [x, y, z] = splat.at
    out.push({ ...splat, at: [left + x * cos + z * sin, y, near - x * sin + z * cos] })
  }
}
