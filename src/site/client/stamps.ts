export function stamps(reduced: MediaQueryList) {
  if (reduced.matches || !('IntersectionObserver' in window)) return
  const stamps = document.querySelectorAll<HTMLElement>('.stamp.works')
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.intersectionRatio >= 0.9) {
          entry.target.setAttribute('data-landing', 'landed')
          observer.unobserve(entry.target)
        }
    },
    { threshold: 0.9 },
  )
  for (const stamp of stamps) {
    stamp.dataset.landing = 'waiting'
    observer.observe(stamp)
  }
  reduced.addEventListener(
    'change',
    () => {
      observer.disconnect()
      for (const stamp of stamps) delete stamp.dataset.landing
    },
    { once: true },
  )
}
