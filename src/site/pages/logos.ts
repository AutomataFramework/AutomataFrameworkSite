import { type Feature, waitsFor } from '../features.ts'
import { icon } from '../icons.ts'

const shapes = [
  '<circle cx="12" cy="12" r="9"/>',
  '<path d="M12 2 22 12 12 22 2 12z"/>',
  '<path d="M12 3 22 20H2z"/>',
  '<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/>',
  '<path d="M3 4h7v16H3zM14 4h7v16h-7z"/>',
  '<path d="M3 14a9 9 0 0 1 18 0zM3 17h18v3H3z"/>',
]
const names = shapes
  .map(
    (shape, at) =>
      `<span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true">${shape}</svg>Studio Slot 0${at + 1}</span>`,
  )
  .join('')

/** A strip of places kept for studio names. It holds the set twice, so the moving strip has no seam. */
export const logos = (title: string, feature?: Feature, caption = '') =>
  `<section class="logos-band${feature ? ' lift' : ''}"${waitsFor(feature)} aria-label="${title}">
  <div class="logos-head"><p>${title}</p><button hidden type="button" class="logos-toggle" data-logos-toggle aria-pressed="false" aria-label="Pause the scrolling logos">${icon('pause', 'pause')}${icon('play', 'play')}</button></div>
  <div class="logos"><div class="logos-track"><div class="logos-set">${names}</div><div class="logos-set" aria-hidden="true">${names}</div></div></div>
  ${caption && `<p class="logos-cap">${caption}</p>`}
</section>`
