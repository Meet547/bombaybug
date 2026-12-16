import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const SiteContext = createContext(null)

export function SiteProvider({ children }) {
  const location = useLocation()
  const lenisRef = useRef(null)

  const [contactOpen, setContactOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loaderDone, setLoaderDone] = useState(false)
  const [heroPlay, setHeroPlay] = useState(false)
  const [activeCaseStudy, setActiveCaseStudy] = useState(null)

  const syncLenisPause = useCallback((paused) => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (paused) lenis.stop()
    else lenis.start()
  }, [])

  const openContact = useCallback(() => {
    setMobileMenuOpen(false)
    setContactOpen(true)
  }, [])

  const closeContact = useCallback(() => {
    setContactOpen(false)
  }, [])

  // Sync body classes for shared stylesheet modals & scroll locks
  useEffect(() => {
    document.body.classList.toggle('scroll-form-active', contactOpen)
    document.body.classList.toggle('menu-expanded', mobileMenuOpen)
    if (!contactOpen) {
      document.body.classList.remove('scrolled')
    }
    syncLenisPause(!loaderDone || contactOpen || mobileMenuOpen || !!activeCaseStudy)
  }, [loaderDone, contactOpen, mobileMenuOpen, activeCaseStudy, syncLenisPause])

  // Global Lenis + GSAP ticker setup
  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    if (reducedMotion || isIOS) return

    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 0.9,
      gestureOrientation: 'vertical',
      normalizeWheel: false,
      smoothTouch: false,
    })
    lenisRef.current = lenis
    window.__bbLenis = lenis
    if (document.documentElement.classList.contains('bb-loading')) lenis.stop()

    const onScrollUpdate = () => ScrollTrigger.update()
    lenis.on('scroll', onScrollUpdate)

    const tick = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.off('scroll', onScrollUpdate)
      lenis.destroy()
      lenisRef.current = null
      delete window.__bbLenis
    }
  }, [])

  // Close drawers & reset scroll cleanly on route navigation
  useEffect(() => {
    setMobileMenuOpen(false)
    setContactOpen(false)
    setActiveCaseStudy(null)

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }

    const t = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)

    return () => clearTimeout(t)
  }, [location.pathname])

  // Global Escape key handler
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (activeCaseStudy) setActiveCaseStudy(null)
      else if (contactOpen) setContactOpen(false)
      else if (mobileMenuOpen) setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [activeCaseStudy, contactOpen, mobileMenuOpen])

  return (
    <SiteContext.Provider
      value={{
        contactOpen,
        openContact,
        closeContact,
        mobileMenuOpen,
        setMobileMenuOpen,
        loaderDone,
        setLoaderDone,
        heroPlay,
        setHeroPlay,
        activeCaseStudy,
        setActiveCaseStudy,
      }}
    >
      {children}
    </SiteContext.Provider>
  )
}

export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside SiteProvider')
  return ctx
}
