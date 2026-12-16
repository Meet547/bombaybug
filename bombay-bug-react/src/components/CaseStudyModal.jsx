import { projectContentKey } from '../studio/content'
import { useRef } from 'react'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { SiteImage, siteValue, useContentSettings } from '../studio/siteSettings'
import { useSite } from '../context/SiteContext'

export default function CaseStudyModal() {
  const { activeCaseStudy, setActiveCaseStudy, openContact } = useSite()

  const content = useContentSettings()
  const dialogRef = useRef(null)
  useDialogFocus(dialogRef, Boolean(activeCaseStudy))

  if (!activeCaseStudy) return null
  const field = projectContentKey(activeCaseStudy)
  const title = siteValue(content, field + '.title')
  const description = siteValue(content, field + '.description')
  const destination = siteValue(content, field + '.url')
  const subtitle = activeCaseStudy.industry || siteValue(content, field + '.subtitle') || 'Case Study' 

  return (
    <div
      ref={dialogRef}
      className="bb-case-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bb-case-title"
      onClick={() => setActiveCaseStudy(null)}
    >
      <div className="bb-case-modal" onClick={(e) => e.stopPropagation()} data-lenis-prevent="">
        <button
          type="button"
          className="bb-case-modal__close"
          onClick={() => setActiveCaseStudy(null)}
          aria-label="Close project details"
        >
          ×
        </button>

        <div style={{ marginBottom: 8, fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#046353', fontWeight: 700 }}>
          {subtitle}
        </div>

        <h2 id="bb-case-title" className="h2-title green" style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.6rem)', marginBottom: 12 }}>
          {title}
        </h2>

        {activeCaseStudy.img && (
          <SiteImage
            src={activeCaseStudy.img}
            srcSet={activeCaseStudy.srcset || undefined}
            alt={title}
            className="bb-case-modal__img"
          />
        )}

        <p style={{ fontSize: '1.05rem', lineHeight: 1.6, marginBottom: 18, color: '#1b3532' }}>
          {description ||
            'Full brand strategy, digital product craftsmanship, and scalable creative execution built with Bombay Bug.'}
        </p>

        {activeCaseStudy.categories?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
            {activeCaseStudy.categories.map((cat) => (
              <span
                key={cat}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: '#e5efe9',
                  color: '#046353',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          {destination && (
            <a
              href={destination}
              target="_blank"
              rel="noreferrer"
              className="bb-cta-btn"
              style={{ textDecoration: 'none' }}
            >
              Visit live project ↗
            </a>
          )}
          <button
            type="button"
            className="bb-work-cue"
            style={{ background: 'none', border: '1px solid rgba(9,41,41,0.2)', borderRadius: 999, padding: '11px 18px', cursor: 'pointer' }}
            onClick={() => {
              setActiveCaseStudy(null)
              openContact()
            }}
          >
            Start something similar →
          </button>
        </div>
      </div>
    </div>
  )
}
