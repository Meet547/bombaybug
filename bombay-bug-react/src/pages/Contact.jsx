import { SiteImage, SiteLink, SiteText, useContentSettings, useSiteValue } from '../studio/siteSettings'
import { useRef } from 'react'
import { useSite } from '../context/SiteContext'
import { useScrollReveals } from '../hooks/useScrollReveals'

export default function Contact() {
  const content = useContentSettings()
  const destination = useSiteValue('contact.button.url')
  const ContactAction = destination ? SiteLink : 'button'
  const pageRef = useRef(null)
  const { openContact } = useSite()
  useScrollReveals(pageRef, [])

  return (
    <div ref={pageRef} className="bb-contact-page">
      <section className="contact-hero-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="contact-hero-inner">
            <div className="contact-hero-row">
              <div className="contact-hero-left-contents">
                <div className="chl-wrap" data-bb-reveal="">
                  <h1 className="h1-title cus-hero-title">
                    <SiteText field="contact.title.start" /> <span className="text-span-48"><SiteText field="contact.title.accent" /></span>
                  </h1>

                  <div className="chr-wrap mob">
                    <SiteImage
                      src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-1080.webp"
                      srcSet="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-500.webp 500w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-800.webp 800w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-1080.webp 1080w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-1600.webp 1338w"
                      sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 940px"
                      loading="lazy"
                      decoding="async"
                      alt="Bombay Bug studio"
                      className="image-120"
                    />
                  </div>

                  <div className="text-block-118">
                    {content['contact.description'] ?? <>Working with brands that refuse to blend in. If you want to break rules, challenge norms, and create work that actually matters, let’s talk. <strong>Our global team is standing by.</strong></>}
                  </div>

                  <div className="cuh-btn">
                    <ContactAction
                      {...(destination ? { to: destination } : { type: 'button', onClick: openContact })}
                      className="branding-btn-style nohover openform-btn w-inline-block"
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="branding-btn-style-flex">
                        <div className="branding-btn-style-text"><SiteText field="contact.button" /></div>
                        <SiteImage
                          src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/67ef8759d3158202b57479f0_Arrow%201%20(1).webp"
                          loading="lazy"
                          decoding="async"
                          alt=""
                          className="branding-btn-style-arrow"
                        />
                      </div>
                    </ContactAction>
                  </div>
                </div>
              </div>

              <div className="contact-hero-right-image" data-bb-reveal="">
                <div className="chr-wrap">
                  <SiteImage
                    src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image.webp"
                    srcSet="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-500.webp 500w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-800.webp 800w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image-1080.webp 1080w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/contact-image.webp 1600w"
                    sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 940px"
                    loading="eager"
                    decoding="async"
                    alt="Contact section visual"
                    className="image-120"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
