import { copyButtons } from './copy.ts'
import { guide } from './guide.ts'
import { menus } from './menus.ts'
import { features, logos, stage } from './previews.ts'
import './search.ts'
import { smooth } from './smooth.ts'
import { stamps } from './stamps.ts'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
features()
logos()
copyButtons()
menus()
guide()
smooth(reduced)
stamps(reduced)
void stage()
for (const panel of document.querySelectorAll('.code, .scroll, .packages')) {
  const update = () =>
    panel.classList.toggle('more-right', panel.scrollLeft + panel.clientWidth < panel.scrollWidth - 1)
  panel.addEventListener('scroll', update)
  new ResizeObserver(update).observe(panel)
  update()
  void document.fonts.ready.then(update)
}
