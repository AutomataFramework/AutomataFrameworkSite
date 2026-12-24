import { featuresFor } from '../features.ts'

/** Shows the parts of the page whose feature is on, or asked for in the address. */
export function features() {
  const on = featuresFor(location.search)
  for (const part of document.querySelectorAll<HTMLElement>('[data-feature]'))
    part.hidden = !on.has(part.dataset.feature ?? '')
}

/** Starts each strip of names moving, now that its button can stop it. */
export function logos() {
  for (const band of document.querySelectorAll('.logos-band')) {
    const strip = band.querySelector('.logos')
    const button = band.querySelector<HTMLButtonElement>('[data-logos-toggle]')
    if (!strip || !button) continue
    strip.setAttribute('data-moving', '')
    button.addEventListener('click', () => {
      const paused = strip.toggleAttribute('data-paused')
      button.setAttribute('aria-pressed', String(paused))
    })
    button.hidden = false
  }
}

/** The pictures drawn by script: the art itself loads only on a page that has one. */
export async function stage() {
  for (const toggle of document.querySelectorAll<HTMLElement>('[data-look-toggle]')) {
    const box = toggle.closest('[data-stage]')
    const canvas = box?.querySelector('canvas')
    const name = box?.querySelector('[data-look-name]')
    const buttons = toggle.querySelectorAll('button')
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const other of buttons) other.setAttribute('aria-pressed', String(other === button))
        if (canvas) canvas.dataset.look = button.dataset.look
        if (name) name.textContent = button.dataset.look ?? ''
      })
      button.hidden = false
    }
    toggle.hidden = false
  }
  const canvases = document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]')
  if (!canvases.length) return
  const { showArt } = await import('./art/art.ts')
  showArt(canvases)
  for (const hint of document.querySelectorAll<HTMLElement>('[data-turn-hint]')) hint.hidden = false
}
