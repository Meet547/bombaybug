import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext'

gsap.registerPlugin(ScrollTrigger)

const referenceOffsets = {
  fade: {},
  bottom: { y: 100 },
  top: { y: -100 },
  left: { x: -100 },
  right: { x: 100 },
}

export function useScrollReveals(containerRef, deps = []) {
  const { loaderDone } = useSite()

  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root || !loaderDone) return
    const targets = root.querySelectorAll('[data-bb-reveal]')
    if (!targets.length) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      targets.forEach((el) => {
        const delay = parseFloat(el.getAttribute('data-bb-delay') || '0') || 0
        const isImage = el.matches('figure, .website-service-hero-images, .contact-hero-right-image, .bb-about-hero-image')
        const travel = el.matches('h1, h2') || el.querySelector('h1, h2') ? 42 : 30
        const anchor = el.dataset.bbRevealAnchor
        const offset = referenceOffsets[el.dataset.bbReveal]
        gsap.fromTo(
          el,
          { opacity: 0, ...(offset ?? { y: travel, scale: isImage ? 0.965 : 1 }) },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: offset ? 1 : isImage ? 1.15 : 0.9,
            delay,
            ease: offset ? 'power3.out' : 'power2.out',
            clearProps: 'transform,opacity,scale',
            scrollTrigger: {
              trigger: anchor ? el.closest(anchor) : el,
              start: offset ? 'top bottom' : 'top 92%',
              once: true,
            },
          }
        )
      })
      const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh())
      return () => cancelAnimationFrame(refreshFrame)
    })

    return () => motion.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, loaderDone, ...deps])
}
