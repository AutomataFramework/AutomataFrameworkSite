import { CAMERA, type Line, type Scene } from './scenes.ts'
import {
  type Colour,
  deep,
  helvetia,
  night,
  olympic,
  type Point,
  line as pale,
  salvia,
  TURN,
  tyrian,
  vandar,
  white,
} from './shapes.ts'

const VINTAGE: Colour[] = [
  night,
  deep,
  tyrian,
  vandar,
  helvetia,
  olympic,
  salvia,
  pale,
  white,
  [6, 24, 66],
  [29, 78, 158],
  [40, 112, 206],
]
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

const paint = ([red, green, blue]: Colour, alpha: number) =>
  `rgba(${red | 0},${green | 0},${blue | 0},${alpha})`

type Project = (at: Point) => { x: number; y: number; depth: number; scale: number }
function camera(width: number, height: number, turn: number): Project {
  const { target, distance, tilt } = CAMERA
  const cos = Math.cos(CAMERA.turn + turn)
  const sin = Math.sin(CAMERA.turn + turn)
  const rise = Math.cos(tilt)
  const lean = Math.sin(tilt)
  return (at) => {
    const x = at[0] - target[0]
    const y = at[1] - target[1]
    const z = at[2] - target[2]
    const near = x * sin + z * cos
    const depth = distance - (y * lean + near * rise)
    const scale = (height * 1.28) / Math.max(depth, 0.2)
    return {
      x: width / 2 + (x * cos - z * sin) * scale,
      y: height * 0.52 - (y * rise - near * lean) * scale,
      depth,
      scale,
    }
  }
}

function drawLine(context: CanvasRenderingContext2D, project: Project, line: Line, unit: number) {
  const points = (line.closed ? [...line.points, ...line.points.slice(0, 1)] : line.points).map(project)
  if (points.some(({ depth }) => depth < 0.4)) return
  context.beginPath()
  for (const { x, y } of points) context.lineTo(x, y)
  context.strokeStyle = paint(line.colour, line.alpha)
  context.lineWidth = (line.handle ? 2.6 : 1.3) * unit
  context.setLineDash((line.dash ?? []).map((length) => length * unit))
  context.stroke()
  context.setLineDash([])
  const tip = points.at(-1)
  if (!line.handle || !tip) return
  const size = 9 * unit
  context.fillStyle = paint(line.colour, 1)
  context.fillRect(tip.x - size / 2, tip.y - size / 2, size, size)
}

function drawFloor(context: CanvasRenderingContext2D, project: Project, unit: number) {
  context.lineWidth = unit
  for (let across = -10; across <= 10; across++)
    for (const sideways of [false, true])
      for (let step = -12; step < 8; step++) {
        const from = project(sideways ? [step, 0, across] : [across, 0, step])
        const to = project(sideways ? [step + 1, 0, across] : [across, 0, step + 1])
        if (from.depth < 0.6 || to.depth < 0.6) continue
        const fade = Math.max(0, 1 - (from.depth - 3) / 13)
        context.strokeStyle = paint(salvia, 0.07 + 0.3 * fade * fade)
        context.beginPath()
        context.moveTo(from.x, from.y)
        context.lineTo(to.x, to.y)
        context.stroke()
      }
}

function round(context: CanvasRenderingContext2D, radius: number, stops: [number, string][]) {
  const fill = context.createRadialGradient(0, 0, 0, 0, 0, radius)
  for (const [at, colour] of stops) fill.addColorStop(at, colour)
  context.fillStyle = fill
  context.beginPath()
  context.arc(0, 0, radius, 0, TURN)
  context.fill()
}

/** Draws the scene. `soft` blends each splat into the next, and without it they are flat dots. */
export function drawScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  { scene, turn, soft, unit }: { scene: Scene; turn: number; soft: boolean; unit: number },
) {
  const left = width * 0.72
  const top = height * 0.28
  const sky = context.createRadialGradient(left, top, 0, left, top, Math.hypot(left, height - top))
  sky.addColorStop(0, '#1d4e9e')
  sky.addColorStop(0.52, '#0d2b52')
  sky.addColorStop(1, '#000831')
  context.fillStyle = sky
  context.fillRect(0, 0, width, height)

  const project = camera(width, height, turn)
  drawFloor(context, project, unit)
  for (const pool of scene.pools) {
    const { x, y, depth, scale } = project([pool.x, 0, pool.z])
    if (depth < 0.6) continue
    context.save()
    context.translate(x, y)
    context.scale(1, Math.sin(CAMERA.tilt))
    round(context, pool.radius * scale, [
      [0, paint(pool.colour, pool.strength)],
      [1, paint(pool.colour, 0)],
    ])
    context.restore()
  }

  const splats = scene.splats
    .map((splat) => ({ ...splat, ...project(splat.at) }))
    .filter(({ depth }) => depth > 0.5)
    .sort((one, other) => other.depth - one.depth)
  for (const { x, y, scale, size, colour, narrow, turn: angle } of splats) {
    const radius = scale * size
    if (soft) {
      context.save()
      context.translate(x, y)
      context.rotate(angle)
      context.scale(narrow, 1)
      round(context, radius * 1.32, [
        [0, paint(colour, 1)],
        [0.62, paint(colour, 0.86)],
        [1, paint(colour, 0)],
      ])
      context.restore()
    } else {
      context.fillStyle = paint(colour, 1)
      context.beginPath()
      context.arc(x, y, Math.max(0.75, radius * 1.05), 0, TURN)
      context.fill()
    }
  }
  for (const line of scene.lines) drawLine(context, project, line, unit)
  if (!soft) return
  const edge = context.createRadialGradient(
    width / 2,
    height / 2,
    height * 0.45,
    width / 2,
    height / 2,
    width * 0.75,
  )
  edge.addColorStop(0, paint(night, 0))
  edge.addColorStop(1, paint(night, 0.55))
  context.fillStyle = edge
  context.fillRect(0, 0, width, height)
}

/** Vintage: every pixel becomes the nearest of twelve colours, with a small pattern to blend them. */
export function reduceColours(context: CanvasRenderingContext2D, width: number, height: number) {
  const image = context.getImageData(0, 0, width, height)
  const { data } = image
  for (let index = 0; index < width * height; index++) {
    const x = index % width
    const y = Math.floor(index / width)
    const shift = ((DITHER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) * 22
    const [red = 0, green = 0, blue = 0] = data.subarray(index * 4, index * 4 + 3)
    let best = night
    let least = Number.POSITIVE_INFINITY
    for (const colour of VINTAGE) {
      const far =
        (red + shift - colour[0]) ** 2 + (green + shift - colour[1]) ** 2 + (blue + shift - colour[2]) ** 2
      if (far >= least) continue
      least = far
      best = colour
    }
    data.set(best, index * 4)
  }
  context.putImageData(image, 0, 0)
}
