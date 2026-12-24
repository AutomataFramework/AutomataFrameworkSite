import { drawScene, reduceColours } from './render.ts'
import { SCENES, type Scene } from './scenes.ts'
import { deep, gold, salvia, white } from './shapes.ts'

const css = ([red, green, blue]: readonly number[]) => `rgb(${red},${green},${blue})`

/** The 2D starter: the white square, the yellow one, and the way between them. */
function drawFlat(context: CanvasRenderingContext2D, width: number, height: number) {
  const tile = Math.ceil(width / 16)
  context.fillStyle = css(deep)
  context.fillRect(0, 0, width, height)
  context.fillStyle = 'rgb(4,18,66)'
  for (let y = 0; y * tile < height; y++)
    for (let x = y % 2; x < 16; x += 2) context.fillRect(x * tile, y * tile, tile, tile)
  const square = (x: number, y: number, inset: number, colour: readonly number[]) => {
    context.fillStyle = css(colour)
    context.fillRect((x + inset) * tile, (y + inset) * tile, tile * (1 - inset * 2), tile * (1 - inset * 2))
  }
  const middle = Math.floor(height / tile / 2)
  for (let x = 5; x < 11; x++) square(x, middle, 0.42, salvia)
  square(4, middle, 0.14, white)
  square(11, middle, 0.14, gold)
}

const built = new Map<string, Scene>()
function sceneOf(name: string) {
  const found = built.get(name) ?? SCENES[name]?.()
  if (found) built.set(name, found)
  return found
}

function draw(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  const { clientWidth, clientHeight } = canvas
  if (!context || !clientWidth || !clientHeight) return
  const ratio = Math.min(devicePixelRatio, 2)
  const width = Math.round(clientWidth * ratio)
  const height = Math.round(clientHeight * ratio)
  canvas.width = width
  canvas.height = height
  const scene = sceneOf(canvas.dataset.scene ?? '')
  if (!scene) return drawFlat(context, width, height)
  const turn = Number(canvas.dataset.turn ?? 0)
  if (canvas.dataset.look !== 'vintage')
    return drawScene(context, width, height, { scene, turn, soft: true, unit: ratio })

  const cell = Math.round((clientWidth >= 460 ? 4 : 3) * ratio)
  const small = document.createElement('canvas')
  small.width = Math.ceil(width / cell)
  small.height = Math.ceil(height / cell)
  const inner = small.getContext('2d', { willReadFrequently: true })
  if (!inner) return
  drawScene(inner, small.width, small.height, { scene, turn, soft: false, unit: 1 })
  reduceColours(inner, small.width, small.height)
  context.imageSmoothingEnabled = false
  context.drawImage(small, 0, 0, small.width * cell, small.height * cell)
}

/** Draws the canvas now and after each change of its size, look or turn, at most once a frame. */
function keepDrawn(canvas: HTMLCanvasElement) {
  let waiting = false
  const redraw = () => {
    if (waiting) return
    waiting = true
    requestAnimationFrame(() => {
      waiting = false
      draw(canvas)
    })
  }
  new ResizeObserver(redraw).observe(canvas)
  new MutationObserver(redraw).observe(canvas, { attributeFilter: ['data-look', 'data-turn'] })
}

function turnByHand(canvas: HTMLCanvasElement) {
  const turn = (by: number) => {
    canvas.dataset.turn = String(Number(canvas.dataset.turn ?? 0) + by)
  }
  canvas.tabIndex = 0
  canvas.addEventListener('keydown', ({ key }) => {
    if (key === 'ArrowLeft' || key === 'ArrowRight') turn(key === 'ArrowLeft' ? -0.2 : 0.2)
  })
  let last: number | undefined
  canvas.addEventListener('pointerdown', (event) => {
    last = event.clientX
    canvas.setPointerCapture(event.pointerId)
  })
  for (const end of ['pointerup', 'pointercancel'])
    canvas.addEventListener(end, () => {
      last = undefined
    })
  canvas.addEventListener('pointermove', (event) => {
    if (last === undefined) return
    turn((event.clientX - last) * 0.008)
    last = event.clientX
  })
}

export function showArt(canvases: Iterable<HTMLCanvasElement>) {
  for (const canvas of canvases) {
    keepDrawn(canvas)
    if (canvas.hasAttribute('data-orbit')) turnByHand(canvas)
  }
}
