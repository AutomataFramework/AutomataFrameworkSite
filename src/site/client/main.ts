import './search.ts'
import { smooth } from './smooth.ts'
import { stamps } from './stamps.ts'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const currentGuide = document.querySelector('nav.side.wide-only [aria-current="page"]')
if (currentGuide) {
  window.addEventListener('load', async () => {
    await document.fonts.ready
    currentGuide.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  })
}
smooth(reduced)
stamps(reduced)
for (const panel of document.querySelectorAll('.code, .scroll')) {
  const update = () =>
    panel.classList.toggle('more-right', panel.scrollLeft + panel.clientWidth < panel.scrollWidth - 1)
  panel.addEventListener('scroll', update)
  new ResizeObserver(update).observe(panel)
  update()
}
