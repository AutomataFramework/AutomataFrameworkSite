/** The phone menu and the list of guides open without a script. This closes them with Escape or a press elsewhere. */
export function menus() {
  const phone = matchMedia('(max-width: 719px)')
  for (const menu of document.querySelectorAll<HTMLDetailsElement>('.menu, .docs-bar')) {
    const close = () => {
      menu.open = false
    }
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !menu.open || document.querySelector('dialog[open]')) return
      close()
      menu.querySelector('summary')?.focus()
    })
    document.addEventListener('click', (event) => {
      if (event.target instanceof Node && !menu.contains(event.target)) close()
    })
    phone.addEventListener('change', close)
  }
}
