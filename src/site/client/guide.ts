/** Marks the part of a guide that is being read in the list beside it. */
function follow(links: HTMLAnchorElement[]) {
  const headings = links.map((link) => document.getElementById(link.hash.slice(1)))
  const mark = () => {
    const passed = headings.filter((heading) => heading && heading.getBoundingClientRect().top < 160).length
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
    const current = atEnd ? links.length - 1 : Math.max(0, passed - 1)
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }
  document.addEventListener('scroll', mark, { passive: true })
  mark()
}

export function guide() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc ol a')]
  if (links.length) follow(links)
  const current = document.querySelector('.docs > .docs-nav [aria-current="page"]')
  if (current)
    window.addEventListener('load', async () => {
      await document.fonts.ready
      current.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
}
