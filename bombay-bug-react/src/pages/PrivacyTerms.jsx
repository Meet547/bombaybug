import { PRIVACY_SECTIONS } from '../data/privacyData'
import { OPEN_CONSENT_EVENT } from '../studio/traffic'
import { SiteImage, SiteText } from '../studio/siteSettings'
import { useRef } from 'react'
import { useScrollReveals } from '../hooks/useScrollReveals'

export default function PrivacyTerms() {
  const pageRef = useRef(null)
  useScrollReveals(pageRef, [])

  return (
    <div ref={pageRef} className="bb-privacy-page">
      <section className="privacy-hero-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="privacy-inside">
            <div className="privacy-icon-wrap" data-bb-reveal="fade" data-bb-delay="0.2">
              <div className="privacy-icon-box">
                <SiteImage
                  src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6815cafe9054179d6f36a585_Layer_1%20(10).webp"
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="privacy-icon-main"
                />
              </div>
              <div className="privacy-icon-box">
                <SiteImage
                  src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/6815cafe012f39457168cab4_Layer_1%20(11).webp"
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="privacy-icon-main"
                />
              </div>
            </div>
            <div data-bb-reveal="bottom" className="privacy-header-wrap">
              <h1 className="h1-title privacy-hero-title">
                <SiteText field="privacy.heading.first" /> <span className="text-span-50">&amp;</span> <SiteText field="privacy.heading.second" />
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="privacy-content-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="privacy-content-inside">
            {PRIVACY_SECTIONS.map((section, index) => (
              <div key={section.title} data-bb-reveal="bottom" className="privacy-content-box">
                <div className="privacy-content-title"><SiteText field={`privacy.section.${index}.title`} /></div>
                <div className="privacy-content-intro"><SiteText field={`privacy.section.${index}.body`} /></div>
                {section.preferences && (
                  <button className="bb-cookie-settings" type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
                    Cookie settings
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
