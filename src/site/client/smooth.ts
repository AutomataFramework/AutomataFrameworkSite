import Lenis from 'lenis'
export function smooth(reduced: MediaQueryList) {
  let wheel: Lenis | undefined
  function configure() {
    wheel?.destroy()
    wheel = reduced.matches
      ? undefined
      : new Lenis({
          autoRaf: true,
          lerp: 0.25,
          prevent: (node) => node.matches('dialog,.code,.scroll,.docs-nav,.toc,.drawer,.examples nav'),
          virtualScroll: ({ deltaX, deltaY, event }) =>
            !event.ctrlKey && Math.abs(deltaX) <= Math.abs(deltaY),
        })
  }
  configure()
  reduced.addEventListener('change', configure)
  window.addEventListener('popstate', (event) => {
    wheel?.stop()
    wheel?.start()
    if (typeof event.state?.siteScroll === 'number') {
      const top = event.state.siteScroll
      if (wheel) wheel.scrollTo(top, { immediate: true })
      else scrollTo(0, top)
    }
  })
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a') : null
    if (
      !link?.hash ||
      link.pathname !== location.pathname ||
      link.origin !== location.origin ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    event.preventDefault()
    link.closest('.menu, .docs-bar')?.removeAttribute('open')
    if (location.hash !== link.hash) {
      history.replaceState({ ...history.state, siteScroll: scrollY }, '')
      history.pushState(null, '', link.hash)
    }
    target.tabIndex = -1
    target.focus({ preventScroll: true })
    const top =
      target.getBoundingClientRect().top +
      scrollY -
      (document.querySelector('header')?.offsetHeight ?? 0) -
      (document.querySelector<HTMLElement>('.docs-bar')?.offsetHeight ?? 0) -
      16
    if (wheel) wheel.scrollTo(top)
    else scrollTo(0, top)
  })
}
