import { SiteImage, SiteLink, SiteText } from '../studio/siteSettings'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useSite } from '../context/SiteContext'

const SERVICE_ROUTES = ['/branding', '/tech', '/automation', '/marketing']

export default function Navbar() {
  const location = useLocation()
  const { mobileMenuOpen, setMobileMenuOpen } = useSite()
  const [scrolled, setScrolled] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)

  const isServicesActive = SERVICE_ROUTES.includes(location.pathname)

  // Compact pill elevation on scroll
  useEffect(() => {
    let ticking = false
    const update = () => {
      ticking = false
      setScrolled((window.scrollY || window.pageYOffset || 0) >= 36)
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setServicesOpen(false)
    setMobileServicesOpen(false)
    setMobileMenuOpen(false)
  }, [location.pathname, setMobileMenuOpen])

  // Close desktop dropdown when clicking outside or resizing above tablet
  useEffect(() => {
    const onDocClick = (e) => {
      if (!e.target.closest('.web-menu-item.sm-exist')) {
        setServicesOpen(false)
      }
      if (
        mobileMenuOpen &&
        !e.target.closest('.website-menu-main.mobilemenu') &&
        !e.target.closest('.website-btn-link.scroll')
      ) {
        setMobileMenuOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setServicesOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 768 && mobileMenuOpen) {
        setMobileMenuOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [mobileMenuOpen, setMobileMenuOpen])

  return (
    <section className={`website-header-section${scrolled ? ' fixed' : ''}`}>
      <div className="w-layout-blockcontainer website-wrapper w-container">
        <div className="website-header-inner">
          <div className="website-logo-wrap">
            <SiteLink
              field="shared.nav.home.url" to="/"
              aria-current={location.pathname === '/' ? 'page' : undefined}
              className={`website-logo-link w-inline-block${location.pathname === '/' ? ' w--current' : ''}`}
            >
              <SiteImage
                src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/whitelogo-800.webp"
                loading="eager"
                decoding="async"
                width="105"
                height="34"
                alt="Bombay Bug Logo"
                className="website-logo-img normal"
              />
              <SiteImage
                src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/olivelogo-800.webp"
                loading="eager"
                decoding="async"
                width="105"
                height="34"
                alt="Bombay Bug Logo"
                className="website-logo-img scroll"
              />
            </SiteLink>
          </div>

          <div className="website-menu-wrap">
            <div className="website-menu-main mob">
              <div className="web-menu-item">
                <SiteLink nav
                  field="shared.nav.about.url" to="/about"
                  className={({ isActive }) => `web-menu-link w-inline-block${isActive ? ' w--current' : ''}`}
                >
                  <div className="webmenu-text"><SiteText field="shared.nav.about.label" fallback="about" /></div>
                </SiteLink>
              </div>
              <div className="web-menu-item">
                <SiteLink nav
                  field="shared.nav.work.url" to="/work"
                  className={({ isActive }) => `web-menu-link w-inline-block${isActive ? ' w--current' : ''}`}
                >
                  <div className="webmenu-text"><SiteText field="shared.nav.work.label" fallback="work" /></div>
                </SiteLink>
              </div>
              <div className={`web-menu-item sm-exist${servicesOpen ? ' is-open' : ''}`}>
                <a
                  href="#services"
                  aria-haspopup="true"
                  aria-expanded={servicesOpen}
                  className={`web-menu-link w-inline-block${isServicesActive ? ' w--current' : ''}`}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setServicesOpen((prev) => !prev)
                  }}
                >
                  <div className="webmenu-text"><SiteText field="shared.nav.services.label" fallback="services" /></div>
                </a>
                <div className="dropdown-submenu">
                  <div className="ds-menu-item">
                    <SiteLink nav
                      field="shared.nav.branding.url" to="/branding"
                      className={({ isActive }) => `ds-menu-item-link w-inline-block${isActive ? ' w--current' : ''}`}
                    >
                      <div className="ds-menu-flex">
                        <SiteImage
                          src="/wf/media/68595e5bc3476f4f5269debb_68021d38ce752e7af0a7e39d_Layer_1-1-.webp"
                          loading="lazy"
                          decoding="async"
                          width="20"
                          height="24"
                          alt=""
                          className="ds-menu-icon"
                        />
                        <div><SiteText field="shared.nav.branding.label" fallback="branding" /></div>
                      </div>
                    </SiteLink>
                  </div>
                  <div className="ds-menu-item">
                    <SiteLink nav
                      field="shared.nav.tech.url" to="/tech"
                      className={({ isActive }) => `ds-menu-item-link w-inline-block${isActive ? ' w--current' : ''}`}
                    >
                      <div className="ds-menu-flex">
                        <SiteImage
                          src="/wf/media/68595e5b1b83683af693f72f_6810c6e9677ea280d400c7e4_Layer_1-3-1-.webp"
                          loading="lazy"
                          decoding="async"
                          width="20"
                          height="21"
                          alt=""
                          className="ds-menu-icon"
                        />
                        <div><SiteText field="shared.nav.tech.label" fallback="tech" /></div>
                      </div>
                    </SiteLink>
                  </div>
                  <div className="ds-menu-item">
                    <SiteLink nav
                      field="shared.nav.automation.url" to="/automation"
                      className={({ isActive }) => `ds-menu-item-link w-inline-block${isActive ? ' w--current' : ''}`}
                    >
                      <div className="ds-menu-flex">
                        <SiteImage
                          src="/wf/media/68595e5ad6d0291302be7966_6810ce0ffad2a6f83b2b1246_Layer_1-4-1-.webp"
                          loading="lazy"
                          decoding="async"
                          width="20"
                          height="18"
                          alt=""
                          className="ds-menu-icon"
                        />
                        <div><SiteText field="shared.nav.automation.label" fallback="automations" /></div>
                      </div>
                    </SiteLink>
                  </div>
                  <div className="ds-menu-item">
                    <SiteLink nav
                      field="shared.nav.marketing.url" to="/marketing"
                      className={({ isActive }) => `ds-menu-item-link last w-inline-block${isActive ? ' w--current' : ''}`}
                    >
                      <div className="ds-menu-flex">
                        <SiteImage
                          src="/wf/media/68595e5ad9d5dc404a6337ae_6810d5398f32281797230ee1_Layer_1-5-1-.webp"
                          loading="lazy"
                          decoding="async"
                          width="20"
                          height="21"
                          alt=""
                          aria-hidden="true"
                          className="ds-menu-icon"
                        />
                        <div><SiteText field="shared.nav.marketing.label" fallback="marketing (soon)" /></div>
                      </div>
                    </SiteLink>
                  </div>
                </div>
              </div>
            </div>

            <div className="website-menu-btn-wrap">
              <div className="website-btn-outer">
                <SiteLink field="shared.nav.contact.url" to="/contact-us" className="website-btn-link mob w-inline-block">
                  <div className="web-flex">
                    <div className="_wf-inside">
                      <div className="website-btn-text normal">let’s talk</div>
                    </div>
                    <div className="wff-right">
                      <SiteImage
                        src="/images/icons/bug-shell-light.png"
                        loading="lazy"
                        decoding="async"
                        width="28"
                        height="23"
                        alt="Bombay Bug Mark"
                        className="website-btn-icon normal"
                      />
                      <SiteImage
                        src="/images/icons/bug-shell-dark.png"
                        loading="lazy"
                        decoding="async"
                        width="28"
                        height="23"
                        alt="Bombay Bug Mark"
                        className="website-btn-icon scroll"
                      />
                    </div>
                  </div>
                </SiteLink>
                <button
                  type="button"
                  aria-expanded={mobileMenuOpen}
                  aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  className="website-btn-link scroll w-inline-block"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setMobileMenuOpen((prev) => !prev)
                  }}
                >
                  <div className="web-flex">
                    <div className="_wf-inside">
                      <div
                        className={`website-btn-text ${mobileMenuOpen ? 'close' : 'scroll'}`}
                        style={{ opacity: 1, position: 'static', transform: 'none' }}
                      >
                        {mobileMenuOpen ? 'close' : 'menu'}
                      </div>
                    </div>
                    <div className="wff-right">
                      <SiteImage
                        src="/images/icons/bug-shell-light.png"
                        loading="lazy"
                        decoding="async"
                        width="28"
                        height="23"
                        alt="Mobile Menu Icon"
                        className="website-btn-icon normal"
                      />
                      <SiteImage
                        src="/images/icons/bug-shell-dark.png"
                        loading="lazy"
                        decoding="async"
                        width="28"
                        height="23"
                        alt="Mobile Menu Color Icon"
                        className="website-btn-icon scroll"
                      />
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile full-screen drawer */}
      <div data-lenis-prevent="" className="website-menu-main mobilemenu">
        <div className="web-menu-item mob">
          <SiteLink nav
            field="shared.nav.home.url" to="/"
            className={({ isActive }) => `web-menu-link mob w-inline-block${isActive ? ' w--current' : ''}`}
          >
            <div className="webmenu-text"><SiteText field="shared.nav.home.label" fallback="home" /></div>
          </SiteLink>
        </div>
        <div className="web-menu-item mob">
          <SiteLink nav
            field="shared.nav.about.url" to="/about"
            className={({ isActive }) => `web-menu-link mob w-inline-block${isActive ? ' w--current' : ''}`}
          >
            <div className="webmenu-text"><SiteText field="shared.nav.about.label" fallback="about" /></div>
          </SiteLink>
        </div>
        <div className="web-menu-item mob">
          <SiteLink nav
            field="shared.nav.work.url" to="/work"
            className={({ isActive }) => `web-menu-link mob w-inline-block${isActive ? ' w--current' : ''}`}
          >
            <div className="webmenu-text"><SiteText field="shared.nav.work.label" fallback="work" /></div>
          </SiteLink>
        </div>
        <div className={`web-menu-item mob is-submenu${mobileServicesOpen ? ' is-sub-active' : ''}`}>
          <a
            href="#mobile-services"
            className="web-menu-link mob w-inline-block"
            onClick={(e) => {
              e.preventDefault()
              setMobileServicesOpen((prev) => !prev)
            }}
          >
            <div className="webmenu-text"><SiteText field="shared.nav.services.label" fallback="services" /></div>
          </a>
          <div className="submenu-side-list">
            <div className="submenu-side-item">
              <SiteLink nav field="shared.nav.branding.url" to="/branding" className="web-menu-link ss-link w-inline-block">
                <div className="webmenu-text"><SiteText field="shared.nav.branding.label" fallback="branding" /></div>
              </SiteLink>
            </div>
            <div className="submenu-side-item">
              <SiteLink nav field="shared.nav.tech.url" to="/tech" className="web-menu-link ss-link w-inline-block">
                <div className="webmenu-text"><SiteText field="shared.nav.tech.label" fallback="tech" /></div>
              </SiteLink>
            </div>
            <div className="submenu-side-item">
              <SiteLink nav field="shared.nav.automation.url" to="/automation" className="web-menu-link ss-link w-inline-block">
                <div className="webmenu-text"><SiteText field="shared.nav.automation.label" fallback="automations" /></div>
              </SiteLink>
            </div>
            <div className="submenu-side-item">
              <SiteLink nav field="shared.nav.marketing.url" to="/marketing" className="web-menu-link ss-link w-inline-block">
                <div className="webmenu-text"><SiteText field="shared.nav.marketing.label" fallback="marketing(soon)" /></div>
              </SiteLink>
            </div>
          </div>
        </div>
        <div className="web-menu-item mob last">
          <SiteLink nav
            field="shared.nav.contact.url" to="/contact-us"
            className={({ isActive }) => `web-menu-link mob w-inline-block${isActive ? ' w--current' : ''}`}
          >
            <div className="webmenu-text"><SiteText field="shared.nav.contact.label" fallback="contact" /></div>
          </SiteLink>
        </div>
      </div>
    </section>
  )
}
