import { useEffect } from 'react'

/* reliable "in view" check (IntersectionObserver does not fire in some preview iframes) */
export function whenInView(
  el: Element | null,
  cb: () => void,
  offset = 0.92,
): () => void {
  if (!el) return () => {}
  let done = false
  const check = () => {
    if (done || !el) return
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight * offset && r.bottom > 0) {
      done = true
      cb()
      cleanup()
    }
  }
  const cleanup = () => {
    window.removeEventListener('scroll', check)
    window.removeEventListener('resize', check)
  }
  window.addEventListener('scroll', check, { passive: true })
  window.addEventListener('resize', check)
  check()
  requestAnimationFrame(check)
  setTimeout(check, 120)
  return cleanup
}

/* scroll reveal — arm hidden state only in a painting context (rAF) */
export function useScrollReveal(enabled: boolean, dep: unknown) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    if (!enabled) {
      document.documentElement.classList.remove('reveal-on')
      els.forEach((e) => e.classList.add('in'))
      return
    }
    const raf = requestAnimationFrame(() => {
      document.documentElement.classList.add('reveal-on')
    })
    const cleanups = els.map((e) => whenInView(e, () => e.classList.add('in'), 0.94))
    return () => {
      cancelAnimationFrame(raf)
      cleanups.forEach((c) => c && c())
    }
  }, [enabled, dep])
}
