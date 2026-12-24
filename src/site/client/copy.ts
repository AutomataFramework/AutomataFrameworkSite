/** Shows each copy button and lets it say how it went. */
export function copyButtons() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    const label = button.querySelector('span')
    if (!label) continue
    const words = label.textContent
    let timer = 0
    const say = (text: string) => {
      label.textContent = text
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        label.textContent = words
      }, 1600)
    }
    button.addEventListener('click', () => {
      navigator.clipboard?.writeText(button.dataset.copy ?? '').then(
        () => say('Copied'),
        () => say('Not copied'),
      )
    })
    label.setAttribute('aria-live', 'polite')
    button.hidden = !navigator.clipboard
  }
}
