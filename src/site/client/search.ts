import { matches, type Result } from '../search.ts'

declare const __SITE_SEARCH__: Result[]
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.matches('input, textarea, select')

function enable(dialog: HTMLDialogElement) {
  const input = dialog.querySelector('input')
  const results = dialog.querySelector('.results')
  const close = dialog.querySelector('button')
  const primary = document.querySelector<HTMLButtonElement>('.search-open')
  if (!input || !results || !close || !primary) return
  const menu = document.querySelector<HTMLElement>('.menu > summary')
  let opener: HTMLElement = primary
  let selected = 0
  let links: HTMLAnchorElement[] = []
  const select = (position: number) => {
    selected = position
    links.forEach((link, i) => {
      link.setAttribute('aria-selected', String(i === selected))
    })
    const active = links[selected]
    if (active) input.setAttribute('aria-activedescendant', active.id)
    else input.removeAttribute('aria-activedescendant')
  }
  const update = () => {
    links = matches(__SITE_SEARCH__, input.value).map(({ kind, title, detail, path }, i) => {
      const link = document.createElement('a')
      link.href = path
      link.id = `result-${i}`
      link.setAttribute('role', 'option')
      link.tabIndex = -1
      for (const [name, value] of [
        ['kind', kind],
        ['title', title],
        ['detail', detail],
      ] as const) {
        const element = document.createElement(name === 'title' ? 'strong' : 'span')
        element.className = name
        element.textContent = value
        link.append(element)
      }
      return link
    })
    results.replaceChildren(...links)
    if (!links.length) {
      const empty = document.createElement('p')
      empty.className = 'none'
      empty.role = 'status'
      empty.textContent = 'Nothing matches. Try a shorter word.'
      results.append(empty)
    }
    select(0)
    results.scrollTop = 0
    dialog.scrollTop = 0
  }
  const open = (button: HTMLButtonElement) => {
    if (dialog.open) return
    dialog.returnValue = ''
    const active = document.activeElement
    opener =
      !button.checkVisibility() &&
      active instanceof HTMLElement &&
      active.tabIndex >= 0 &&
      active.checkVisibility()
        ? active
        : button
    input.value = ''
    update()
    dialog.showModal()
    input.focus()
  }
  dialog.hidden = false
  close.hidden = false
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    if (dialog.returnValue === 'navigate') return
    const target = opener.checkVisibility() ? opener : primary.checkVisibility() ? primary : menu
    target?.focus({ preventScroll: true })
  }
  results.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) dialog.close('navigate')
  })
  input.oninput = update
  dialog.onkeydown = (event) => {
    if (event.key === 'Tab') {
      event.preventDefault()
      if (document.activeElement === input) close.focus()
      else input.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      dialog.close()
    } else if (event.target === input && links.length) {
      if (event.key === 'Enter') {
        event.preventDefault()
        links[selected]?.click()
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        select((selected + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length)
        links[selected]?.scrollIntoView({ block: 'nearest' })
      }
    }
  }
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (dialog.open) dialog.close()
      else open(primary)
    } else if (event.key === '/' && !dialog.open && !typing(event.target)) {
      event.preventDefault()
      open(primary)
    }
  })
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-search]')) {
    button.onclick = () => open(button)
    button.hidden = false
  }
  for (const hint of document.querySelectorAll('[data-key]'))
    hint.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'
}
const dialog = document.querySelector<HTMLDialogElement>('dialog.search')
if (dialog) enable(dialog)
