import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext'

const DRAW_MS = 3000
const ROLL_MS = 1120
const REST_MS = 120

export default function Preloader() {
  const { loaderDone, setLoaderDone, setHeroPlay } = useSite()
  const loaderRef = useRef(null)

  useLayoutEffect(() => {
    if (loaderDone) return

    const root = document.documentElement
    const body = document.body
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    root.classList.add('bb-loading')
    body.classList.add('bb-loading')

    let animationFrame
    let fallback
    const paintFrame = window.requestAnimationFrame(() => {
      animationFrame = window.requestAnimationFrame(() => {
        loaderRef.current?.classList.add('is-running')
        // Release the page even if a browser suppresses animation events.
        fallback = window.setTimeout(() => {
          setHeroPlay(true)
          setLoaderDone(true)
        }, reduced ? 500 : DRAW_MS + REST_MS + ROLL_MS + 250)
      })
    })

    return () => {
      window.cancelAnimationFrame(paintFrame)
      window.cancelAnimationFrame(animationFrame)
      clearTimeout(fallback)
      root.classList.remove('bb-loading')
      body.classList.remove('bb-loading')
    }
  }, [loaderDone, setLoaderDone, setHeroPlay])

  useLayoutEffect(() => {
    if (!loaderDone) return
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => window.cancelAnimationFrame(frame)
  }, [loaderDone])

  if (loaderDone) return null

  return (
    <div
      className="bb-loader"
      ref={loaderRef}
      id="bb-loader"
      role="status"
      aria-label="Loading Bombay Bug"
      style={{ '--bb-draw': `${DRAW_MS}ms`, '--bb-roll': `${ROLL_MS}ms`, '--bb-rest': `${REST_MS}ms` }}
      onAnimationStart={(event) => {
        if (event.target === event.currentTarget) setHeroPlay(true)
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          setHeroPlay(true)
          setLoaderDone(true)
        }
      }}
    >
      <div className="bb-loader__logo" aria-hidden="true">
        <svg className="bb-loader__mark" viewBox="0 0 136 120">
          <defs>
            <mask id="bb-ink-mask" maskUnits="userSpaceOnUse" x="-30" y="-30" width="196" height="180">
              <path
                className="bb-loader__stroke"
                pathLength="1"
                d="M19 146 V10 H81 C102 10 115 19 115 33 C115 51 92 60 72 60 H39 C52 60 73 60 88 60 C111 60 121 74 121 88 C121 103 105 110 83 110 H19"
                fill="none"
                stroke="white"
                strokeWidth="46"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect className="bb-loader__ink-seal" width="136" height="120" fill="white" />
            </mask>
          </defs>
          <path
            className="bb-loader__ink"
            mask="url(#bb-ink-mask)"
            fillRule="evenodd"
            d="M0 0 H82 C110 0 128 14 128 33 C128 46 118 55 104 58 C122 62 134 73 134 90 C134 109 114 120 84 120 H0 L0 68 L6 60 L0 52 Z M38 22 V48 H82 C94 48 100 43 100 35 C100 27 94 22 82 22 Z M38 71 V98 H86 C99 98 106 93 106 84.5 C106 76 99 71 86 71 Z"
          />
        </svg>
        <div className="bb-loader__name">
          <span><span>OMBAY</span></span>
          <span><span>UG</span></span>
        </div>
      </div>
      <svg className="bb-loader__curl" viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="bb-curtain-edge" x2="0" y2="1">
            <stop stopColor="#064d42" />
            <stop offset=".5" stopColor="#087566" />
            <stop offset=".82" stopColor="#086759" />
            <stop offset="1" stopColor="#053e36" />
          </linearGradient>
        </defs>
        <path fill="url(#bb-curtain-edge)" d="M0 0H1200V17C1030 18 850 56 630 64C382 73 142 49 0 23Z" />
      </svg>
    </div>
  )
}
