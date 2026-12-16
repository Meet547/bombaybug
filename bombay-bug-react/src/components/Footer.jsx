import { SiteImage, SiteLink, SiteText, useSiteValue } from '../studio/siteSettings'
import { useSite } from '../context/SiteContext'

export default function Footer() {
  const { contactOpen, openContact } = useSite()
  const destination = useSiteValue('shared.footer.brief.url')
  const BriefAction = destination ? SiteLink : 'button'
  const briefProps = destination ? { to: destination } : {
    type: 'button', onClick: openContact, 'aria-controls': 'project-brief-drawer', 'aria-expanded': contactOpen,
  }

  return (
    <section className="website-footer-section">
      <div className="fc-combine">
        <div className="w-layout-blockcontainer website-wrapper rmp w-container">
          <div className="website-footer-inner">
            <div className="website-footer-top">
              <div className="footer-column-left">
                <div className="footer-middle-wrap left">
                  <div className="footer-work-text big"><SiteText field="shared.footer.heading" /></div>
                  <BriefAction
                    {...briefProps}
                    className="footer-submit-link openform-btn full bb-footer-brief-button"
                  >
                    <span className="footer-btn-flex">
                      <span className="footer-btn-text"><SiteText field="shared.footer.brief" /></span>
                      <SiteImage
                        src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/67f37d2342f8a91f4f6d89c2_Arrow%203.webp"
                        loading="lazy"
                        decoding="async"
                        alt=""
                        width="26"
                        height="14"
                        className="footer-btn-arrow"
                      />
                    </span>
                  </BriefAction>
                  <div className="footer-work-text mail">
                    <SiteLink field="shared.footer.email.url" to="mailto:hello@bombaybug.com" className="footer-email mail">
                      <SiteText field="shared.footer.email.label" />
                    </SiteLink>
                  </div>
                </div>
              </div>

              <div className="footer-column-right full">
                <div className="fcm-wrap">
                  <div className="fm-menu-top-title"><SiteText field="shared.footer.quick" /></div>
                  <div className="footertop-menu short full">
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.about.url" to="/about" className="footertop-menu-link short">
                      <SiteText field="shared.nav.about.label" />
                    </SiteLink>
                    </div>
                    <div className="menu-line-footer" />
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.work.url" to="/work" className="footertop-menu-link short">
                      <SiteText field="shared.nav.work.label" />
                    </SiteLink>
                    </div>
                    <div className="menu-line-footer" />
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.contact.url" to="/contact-us" className="footertop-menu-link short">
                      <SiteText field="shared.nav.contact.label" />
                    </SiteLink>
                    </div>
                  </div>
                </div>

                <div className="fcm-wrap">
                  <div className="fm-menu-top-title"><SiteText field="shared.footer.services" /></div>
                  <div className="footertop-menu short full">
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.branding.url" to="/branding" className="footertop-menu-link short">
                      <SiteText field="shared.nav.branding.label" />
                    </SiteLink>
                    </div>
                    <div className="menu-line-footer" />
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.tech.url" to="/tech" className="footertop-menu-link short">
                      <SiteText field="shared.nav.tech.label" />
                    </SiteLink>
                    </div>
                    <div className="menu-line-footer" />
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.automation.url" to="/automation" className="footertop-menu-link short">
                      <SiteText field="shared.nav.automation.label" />
                    </SiteLink>
                    </div>
                    <div className="menu-line-footer" />
                    <div className="footertop-menu-item short">
                      <SiteLink field="shared.nav.marketing.url" to="/marketing" className="footertop-menu-link short">
                      <SiteText field="shared.nav.marketing.label" />
                    </SiteLink>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="website-footer-bottom block">
              <div className="fbc-wrap flex">
                <div className="footer-ct">© {new Date().getFullYear()} Bombay Bug</div>
                <div className="footer-ct">
                  <SiteLink field="shared.nav.privacy.url" to="/privacy-terms" className="footer-ct-link">
                      <SiteText field="shared.nav.privacy.label" />
                    </SiteLink>
                </div>
              </div>

              <div className="footer-bottm-column-left full rel">
                <div className="footer-ct rb">
                  <SiteLink field="shared.nav.privacy.url" to="/privacy-terms" className="footer-ct-link">
                      <SiteText field="shared.nav.privacy.label" />
                    </SiteLink>
                </div>
                <div className="div-block-188 logo-footer-wrap">
                  <SiteImage
                    src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/footer-1080.webp"
                    srcSet="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/footer-500.webp 500w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/footer-800.webp 800w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/footer-1080.webp 1080w, /cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/footer-1600.webp 1600w"
                    sizes="(max-width: 767px) 100vw, (max-width: 991px) 728px, 1349px"
                    alt="Bombay Bug Footer Wordmark"
                    loading="lazy"
                    decoding="async"
                    style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
                  />
                </div>
                <div className="footer-ct cp">© {new Date().getFullYear()} Bombay Bug</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
