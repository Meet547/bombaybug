import { SiteImage, SiteText } from '../studio/siteSettings'
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ALGORITHM_IMAGES } from '../data/homeData'
import '../styles/algorithm-showcase.css'

gsap.registerPlugin(ScrollTrigger)

const sequence = [...ALGORITHM_IMAGES, ...ALGORITHM_IMAGES]
const desktop = '(min-width: 768px)'
const filmstrip = '(max-width: 767.98px), (hover: none) and (pointer: coarse)'
const motion = '(prefers-reduced-motion: no-preference)'

function attachPointerTrail(section) {
  const images = [...section.querySelectorAll('.algorithm-gallery__trail img')]
  let active
  let activeIndex = -1
  let lastPoint

  function clear() {
    active?.classList.remove('is-active')
    active = undefined
    activeIndex = -1
    lastPoint = undefined
  }

  function move(event) {
    if (event.pointerType === 'touch') return
    const { clientX, clientY } = event
    if (lastPoint && Math.hypot(clientX - lastPoint.x, clientY - lastPoint.y) <= window.innerWidth * 0.05) return

    const bounds = section.getBoundingClientRect()
    active?.classList.remove('is-active')
    activeIndex = activeIndex < 0 ? 1 : (activeIndex + 1) % images.length
    active = images[activeIndex]
    active.style.left = `${clientX - bounds.left}px`
    active.style.top = `${clientY - bounds.top}px`
    active.classList.add('is-active')
    lastPoint = { x: clientX, y: clientY }
  }

  section.addEventListener('pointerenter', move, { passive: true })
  section.addEventListener('pointermove', move, { passive: true })
  section.addEventListener('pointerleave', clear)
  window.addEventListener('blur', clear)
  return () => {
    section.removeEventListener('pointerenter', move)
    section.removeEventListener('pointermove', move)
    section.removeEventListener('pointerleave', clear)
    window.removeEventListener('blur', clear)
    clear()
  }
}

function attachMobileFilmstrip(viewport) {
  const track = viewport.firstElementChild
  let visible = false
  let frame = 0
  let lastTime = 0
  let offset = viewport.scrollLeft
  let appliedOffset = offset
  let pauseUntil = 0
  let touching = false

  function tick(now) {
    if (lastTime && !touching && now >= pauseUntil) {
      const loopWidth = track.scrollWidth / 2
      if (loopWidth > 0) {
        offset = (offset + Math.min(now - lastTime, 50) * (139 / 5000)) % loopWidth
        viewport.scrollLeft = offset
        appliedOffset = viewport.scrollLeft
      }
    }
    lastTime = now
    frame = requestAnimationFrame(tick)
  }

  function onScroll() {
    if (Math.abs(viewport.scrollLeft - appliedOffset) < 1) return
    offset = viewport.scrollLeft
    pauseUntil = performance.now() + 450
  }

  function onTouchStart() {
    touching = true
  }

  function onTouchEnd() {
    touching = false
    pauseUntil = performance.now() + 450
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return
    visible = entry.isIntersecting
    if (visible) {
      lastTime = 0
      frame = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(frame)
    }
  })
  observer.observe(viewport)
  viewport.addEventListener('scroll', onScroll, { passive: true })
  viewport.addEventListener('touchstart', onTouchStart, { passive: true })
  viewport.addEventListener('touchend', onTouchEnd)
  viewport.addEventListener('touchcancel', onTouchEnd)

  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    viewport.removeEventListener('scroll', onScroll)
    viewport.removeEventListener('touchstart', onTouchStart)
    viewport.removeEventListener('touchend', onTouchEnd)
    viewport.removeEventListener('touchcancel', onTouchEnd)
  }
}

export default function AlgorithmShowcase() {
  const sectionRef = useRef(null)
  const viewportRef = useRef(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const viewport = viewportRef.current
    const media = gsap.matchMedia()
    media.add(motion, () => {
      const items = section.querySelectorAll('[data-algorithm-reveal]')
      gsap.set(items, { opacity: 0 })
      items.forEach((item) => {
        gsap.fromTo(item, { y: 100 }, {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: item, start: 'top bottom', once: true },
        })
      })
    })
    media.add(desktop, () => attachPointerTrail(section))
    media.add({ filmstrip, motion }, (context) => {
      if (context.conditions.filmstrip && context.conditions.motion) {
        return attachMobileFilmstrip(viewport)
      }
    })
    return () => media.revert()
  }, [])

  return (
    <section className="algorithm-section" ref={sectionRef} aria-labelledby="algorithm-title">
      <div className="algorithm-gallery__trail" aria-hidden="true">
        {ALGORITHM_IMAGES.map((img) => (
          <SiteImage key={img.id} className="mov__img" src={img.src} width={img.width} height={img.height} alt="" loading="lazy" decoding="async" />
        ))}
      </div>
      <div className="w-layout-blockcontainer website-wrapper w-container">
        <div className="algorithm-gallery__viewport" ref={viewportRef} aria-hidden="true" tabIndex={-1}>
          <div className="algorithm-gallery__track">
            {[0, 1].map((copy) => (
              <div className="algorithm-gallery__sequence" key={copy}>
                {sequence.map((img, index) => (
                  <div className="algorithm-gallery__frame" key={index}>
                    <SiteImage src={img.src} width={img.width} height={img.height} alt="" loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="algorithm-inner">
          <h2 id="algorithm-title" data-algorithm-reveal className="h2-title green algorthm-header">
            <strong className="bold-text-35"><SiteText field="home.algorithm.heading" /></strong>
            <span className="text-span-16">
              <strong className="bold-text-33"> <SiteText field="home.algorithm.accent" /></strong>
            </span>
          </h2>
          <div data-algorithm-reveal className="algorithm-text">
            <SiteText field="home.algorithm.copy" />
          </div>
        </div>
      </div>
    </section>
  )
}
