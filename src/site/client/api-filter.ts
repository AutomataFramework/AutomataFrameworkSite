const filter = document.querySelector<HTMLElement>('.filter')
const input = document.querySelector<HTMLInputElement>('#api-filter')
const count = document.querySelector('.filter .count')
if (filter && input && count) {
  const chips = filter.querySelectorAll('button')
  let selected = ''
  const update = () => {
    const query = input.value.trim().toLowerCase()
    let shown = 0
    for (const group of document.querySelectorAll<HTMLElement>('.pkg')) {
      const before = shown
      for (const entry of group.querySelectorAll<HTMLElement>('.entry')) {
        entry.hidden =
          Boolean(selected && selected !== group.id) ||
          ![...entry.children].some((child) => child.textContent.toLowerCase().includes(query))
        if (!entry.hidden) shown++
      }
      group.hidden = shown === before
    }
    count.textContent = `${shown} ${shown === 1 ? 'name' : 'names'} shown`
  }
  for (const chip of chips) {
    chip.hidden = false
    chip.addEventListener('click', () => {
      selected = chip.dataset.pkg ?? ''
      for (const other of chips) other.setAttribute('aria-pressed', String(other === chip))
      update()
    })
  }
  input.addEventListener('input', update)
  update()
  filter.hidden = false
}
