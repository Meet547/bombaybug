import { useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import { SiteImage } from '../studio/siteSettings'
import '../styles/not-found.css'

export default function NotFound() {
  const { pathname } = useLocation()
  const { openContact } = useSite()
  const sectionRef = useRef(null)

  function handlePointerMove(event) {
    if (event.pointerType === 'touch') return
    const el = sectionRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    el.style.setProperty('--nf-x', `${x.toFixed(1)}%`)
    el.style.setProperty('--nf-y', `${y.toFixed(1)}%`)
  }

  return (
    <section
      ref={sectionRef}
      className="bb-notfound dark-menu"
      aria-labelledby="bb-notfound-title"
      onPointerMove={handlePointerMove}
    >
      <svg className="bb-notfound__ribbon" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="bb-nf-gradient">
            <stop offset="0" stopColor="#F58369" />
            <stop offset="0.35" stopColor="#046353" />
            <stop offset="0.72" stopColor="#14BC7E" />
            <stop offset="1" stopColor="#C7D993" />
          </linearGradient>
        </defs>
        <path
          d="M -40 640 C 260 640 310 420 560 420 C 780 420 790 710 1020 710 C 1250 710 1280 340 1640 340"
          fill="none"
          stroke="url(#bb-nf-gradient)"
          strokeWidth="26"
          strokeLinecap="round"
        />
      </svg>

      <div className="bb-notfound__watermark" aria-hidden="true">404</div>

      <div className="bb-notfound__inner">
        <div className="bb-notfound__pill">
          <span className="bb-notfound__dot" aria-hidden="true" />
          <span>404 · {pathname}</span>
        </div>

        <div className="bb-notfound__art">
          <SiteImage
            src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/404-Error-800.webp"
            alt="Page not found illustration"
          />
        </div>

        <h1 id="bb-notfound-title" className="bb-notfound__title">
          wrong turn, <span className="bb-notfound__accent">good taste.</span>
        </h1>

        <p className="bb-notfound__copy">
          This corner of the internet doesn’t exist yet. Let’s get you back to Shaping the Vibe.
        </p>

        <div className="bb-notfound__actions">
          <Link to="/" className="bb-cta-btn" style={{ textDecoration: 'none' }}>
            <span className="bb-roll">
              <span className="bb-roll-a">back to home →</span>
              <span className="bb-roll-b" aria-hidden="true">back to home →</span>
            </span>
          </Link>
        </div>

        <nav className="bb-notfound__links" aria-label="Helpful destinations">
          <Link to="/work" className="bb-notfound__chip">Our Work</Link>
          <Link to="/about" className="bb-notfound__chip">About</Link>
          <Link to="/branding" className="bb-notfound__chip">Branding</Link>
          <button type="button" className="bb-notfound__chip" onClick={openContact}>
            Let’s Talk
          </button>
        </nav>
      </div>
    </section>
  )
}
