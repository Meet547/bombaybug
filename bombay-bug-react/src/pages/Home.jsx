import { SiteImage, SiteLink, SiteText, useContentSettings, useSiteValue } from '../studio/siteSettings'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HeroNotiune from '../components/HeroNotiune'
import AlgorithmShowcase from '../components/AlgorithmShowcase'
import HomeWorkShowcase from '../components/HomeWorkShowcase'
import { useSite } from '../context/SiteContext'
import { useScrollReveals } from '../hooks/useScrollReveals'
import {
  APPROACH_ITEMS,
  GENZ_WAY_SLIDES,
  WHAT_WE_DO_ITEMS,
} from '../data/homeData'
import '../styles/home-services.css'

gsap.registerPlugin(ScrollTrigger)

export default function Home() {
  const content = useContentSettings()
  const headlineWords = useSiteValue('home.intro.headingAnimated')
  const pageRef = useRef(null)
  const splitTextRef = useRef(null)
  const whatWeDoRef = useRef(null)
  const approachRef = useRef(null)

  const { openContact } = useSite()

  useScrollReveals(pageRef, [])

  // Homepage scroll choreography.
  useEffect(() => {
    const root = pageRef.current
    if (!root) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const approach = approachRef.current

    const motion = gsap.matchMedia()
    const ctx = gsap.context(() => {
      if (splitTextRef.current) {
        const chars = splitTextRef.current.querySelectorAll('span')
        if (reducedMotion) {
          gsap.set(chars, {
            opacity: 1,
            y: 0,
            fontWeight: 400,
            fontStyle: 'italic',
            color: '#c7d993',
            fontFamily: 'Ppeditorialnew, Arial, sans-serif',
          })
        } else {
          gsap.fromTo(
            chars,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              fontWeight: 400,
              fontStyle: 'italic',
              color: '#c7d993',
              fontFamily: 'Ppeditorialnew, Arial, sans-serif',
              duration: 0.75,
              stagger: 0.035,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: splitTextRef.current,
                start: 'top 85%',
                once: true,
              },
            }
          )
        }
      }

      motion.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('.our-approach-headers, .our-approach-right', approach).forEach((element, index) => {
          gsap.from(element, {
            opacity: 0,
            y: 100,
            duration: 1,
            delay: index * 0.2,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            scrollTrigger: { trigger: element, start: 'top bottom', once: true },
          })
        })
      })

      motion.add('(min-width: 300px) and (prefers-reduced-motion: no-preference)', () => {
        const deck = whatWeDoRef.current
        const cards = gsap.utils.toArray('.web-what-we-do-main', deck)
        const cardInterval = 1.5
        let lastActiveCard
        function updateActiveCard(time) {
          const activeCard = Math.floor((time - 0.25) / cardInterval)
          if (activeCard === lastActiveCard) return
          lastActiveCard = activeCard
          cards.forEach((card, index) => { card.inert = index !== activeCard })
        }

        updateActiveCard(0)
        const timeline = gsap.timeline({
          onUpdate() {
            updateActiveCard(this.time())
          },
          scrollTrigger: {
            trigger: deck,
            pin: true,
            refreshPriority: 1,
            start: 'top top',
            end: `+=${500 * cards.length}`,
            scrub: 0.2,
          },
        })

        cards.forEach((card, index) => {
          const start = index * cardInterval
          timeline
            .from(card, { scale: 0.9, opacity: 0, duration: 0.5, ease: 'power2.out' }, start)
            .from(card.querySelector('.web-what-we-do-contents'), { scale: 0.8, x: -100, opacity: 0, duration: 0.8, ease: 'power2.out' }, start)
            .from(card.querySelector('.web-what-we-do-images'), { x: 100, opacity: 0, duration: 0.8, ease: 'power2.out' }, start + 0.2)
        })
        return () => cards.forEach(card => { card.inert = false })
      })
    }, root)

    // Load the moving gallery images before they come into view.
    const loops = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        target.toggleAttribute('data-playing', isIntersecting)
        if (isIntersecting) target.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager' })
      })
    }, { rootMargin: '350px 0px' })
    root.querySelectorAll('[data-home-loop]').forEach(loop => loops.observe(loop))

    function updateApproachColor() {
      const { top, height } = approach.getBoundingClientRect()
      approach.classList.toggle('in-view', top + height / 2 < window.innerHeight)
    }
    window.addEventListener('scroll', updateApproachColor, { passive: true })
    window.addEventListener('resize', updateApproachColor)
    updateApproachColor()

    // The work showcase gains its sticky scroll track once its canvas is ready.
    // Recalculate the downstream pin when the showcase changes height.
    let mounted = true
    let refreshFrame = 0
    function scheduleRefresh() {
      if (!mounted || refreshFrame) return
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0
        ScrollTrigger.refresh()
        updateApproachColor()
      })
    }
    const workSize = new ResizeObserver(scheduleRefresh)
    workSize.observe(root.querySelector('#our-work'))
    document.fonts?.ready?.then(scheduleRefresh)

    return () => {
      mounted = false
      cancelAnimationFrame(refreshFrame)
      workSize.disconnect()
      loops.disconnect()
      window.removeEventListener('scroll', updateApproachColor)
      window.removeEventListener('resize', updateApproachColor)
      motion.revert()
      ctx.revert()
      approach.classList.remove('in-view')
    }
  }, [headlineWords])

  return (
    <div ref={pageRef} className="bb-home-page">
      {/* Stage 1 + 2: Scroll-driven Landing & 3D "bombay bug" O Portal */}
      <HeroNotiune />

      <section id="home-about" className="home-about-section dark-menu">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="home-about-inner">
            <div className="home-about-top">
              <div className="home-about-flex">
                <div className="home-about-left">
                  <div className="home-about-left-wrap">
                    <div className="home-about-intro"><SiteText field="home.intro.line" /><br /><SiteText field="home.intro.second" /> <strong className="bold-text-32"><SiteText field="home.intro.accent" /></strong></div>
                    <div className="home-about-icon-wrap"><SiteImage src="/images/icons/bug-mascot.png" loading="lazy" width="198" height="150" alt="Bombay Bug Mascot" className="home-about-icon" /></div>
                  </div>
                </div>
                <div className="home-about-right"><div className="home-about-right-wrap">
                  <h2 className="h2-title short"><SiteText field="home.intro.heading" /> <span className="text-span-51"><SiteText field="home.intro.headingAccent" /></span> <SiteText field="home.intro.headingEnd" /> <span ref={splitTextRef} className="split-text">{Array.from(headlineWords).map((char, index) => <span key={index}>{char === ' ' ? '\u00a0' : char}</span>)}</span></h2>
                </div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AlgorithmShowcase />

      <HomeWorkShowcase />

      {/* Section 5: What We Do Infinite Marquee */}
      <section id="what-we-do" className="website-marquee-section dark-menu" aria-hidden="true">
        <div className="marquee-slider bb-marquee-viewport">
          <div className="bb-text-marquee-track">
            {[0, 1].map(group => (
              <div key={group} className="bb-services-marquee-group marquee-texts marquee-slide">
                {Array.from({ length: 8 }, (_, phrase) => (
                  <span key={phrase} className="bb-services-marquee-repeat">
                    <SiteText field="home.services.tickerStart" /> <em className="text-span-22"><SiteText field="home.services.tickerAccent" /></em> <span className="marq-dot">.</span>{'\u00a0'}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: What We Do Pinned Card Deck */}
      <section id="horizontal-section" className="website-what-we-do-section" ref={whatWeDoRef} aria-label="What we do">
        <div className="horizontal-track">
          {WHAT_WE_DO_ITEMS.map((item) => (
            <section key={item.id} id={item.id} className={item.sectionClass}>
              <div className="w-layout-blockcontainer website-wrapper rmp w-container">
                <div className="web-what-we-do-row">
                  <div className="web-what-we-do-contents">
                    <div className="wwd-contents-wrap">
                      <div className="wwd-line-column" aria-hidden="true">
                        <div className="wwd-line-column-inner">
                          <div className="wwd-number active">{item.num}</div>
                          <div className="wwd-line-main" />
                          <div className="wwd-number">04</div>
                        </div>
                      </div>
                      <div className="wwd-contents-column">
                        <SiteLink field={`home.services.${item.id}.url`} to={item.route} className="bb-home-service-link">
                          <h2 className="h2-title green wwd-main-header"><SiteText field={`home.services.${item.id}.title`} /></h2>
                        </SiteLink>
                        <div className={`wwd-contents-block-main ${item.blockMod}`}>
                          <div className="wwd-info-main"><SiteText field={`home.services.${item.id}.info`} /></div>
                          <ul role="list" className="wwd-list-main">
                            {item.bullets.map((b, bi) => (
                              <li key={bi} className="wwd-list-item-main">
                                {content[`home.services.${item.id}.bullet.${bi}`] ?? (b.prefixBold ? (
                                  <>
                                    <strong>{b.bold}</strong>
                                    {b.rest}
                                  </>
                                ) : (
                                  <>
                                    {b.prefix || ''}
                                    <strong>{b.bold}</strong>
                                    {b.rest}
                                  </>
                                ))}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="web-what-we-do-images">
                    <SiteLink field={`home.services.${item.id}.url`} to={item.route} className="wwd-image-wrap">
                      <SiteImage
                        src={item.img}
                        srcSet={item.srcset}
                        sizes="(max-width: 639px) 100vw, 52vw"
                        loading="lazy"
                        decoding="async"
                        width={item.width}
                        height={item.height}
                        alt={item.title}
                        className="image-113"
                      />
                    </SiteLink>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </section>

      {/* Section 7: The Gen-Z Way */}
      <section className="lento-way-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="lento-way-inner">
            <h2 data-bb-reveal="bottom" className="h4-title">
              <SiteText field="home.genz.start" /> <span className="text-span-19"><SiteText field="home.genz.accent" /></span> <SiteText field="home.genz.end" />
            </h2>
            <div data-bb-reveal="bottom" className="bb-home-genz-gallery" data-home-loop>
              <div className="bb-marquee-viewport" tabIndex={0} role="region" aria-label="Gen-Z Way image gallery">
                <div className="lento-way-slider bb-marquee-track bb-marquee-track--slow">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="bb-marquee-group" aria-hidden={dup === 1}>
                      {GENZ_WAY_SLIDES.map((slide) => (
                        <div key={`${dup}-${slide.id}`} className="lento-way-slide">
                          <SiteImage
                            src={slide.src}
                            loading="lazy"
                            decoding="async"
                            width="305"
                            height="252"
                            alt={dup === 0 ? slide.alt : ''}
                            className="lento-way-slide-img"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div data-bb-reveal="bottom" className="lento-way-contents">
              <div className="lento-way-intro" style={{ whiteSpace: 'pre-line' }}><SiteText field="home.genz.copy" /></div>
              <div className="lento-way-btn-wrap">
                <SiteLink field="home.genz.url" to="/about" className="branding-btn-style dark w-inline-block">
                  <div className="branding-btn-style-flex">
                    <div className="branding-btn-style-text"><SiteText field="home.genz.label" /></div>
                    <SiteImage
                      src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/67ef8759d3158202b57479f0_Arrow%201%20(1).webp"
                      loading="lazy"
                      decoding="async"
                      width="21"
                      height="21"
                      alt="Arrow"
                      className="branding-btn-style-arrow"
                    />
                  </div>
                </SiteLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Our Approach */}
      <section className="our-approach-section dark-menu" ref={approachRef}>
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="our-approach-row">
            <div className="our-approach-left">
              <div className="our-approach-headers">
                <h2 className="h2-title green short">
                  <SiteText field="home.approach.start" /> <span className="text-span-20"><SiteText field="home.approach.accent" /></span>
                </h2>
                <div className="text-block-113">
                  {content['home.approach.copy'] ?? <>We won’t bore you with the <span className="text-span-21">details — we’ll just get the job done. </span>Efficient, seamless, <strong>no chaos.</strong></>}
                </div>
              </div>
            </div>

            <div className="our-approach-right">
              <div className="our-approach-inside">
                {APPROACH_ITEMS.map((item) => (
                  <button
                    type="button"
                    key={item.num}
                    className={`our-approach-row-inner approach-inside-icon${item.first ? ' first' : ''}`}
                    onClick={openContact}
                  >
                    <span className="approach-inside-left">
                      <span className="approach-numbering" aria-hidden="true">{item.num}</span>
                      <span className="approach-texting"><SiteText field={`home.approach.${item.num}`} /></span>
                    </span>
                    <span className="approach-inside-right">
                      <SiteImage
                        src={item.icon}
                        loading="lazy"
                        decoding="async"
                        width="100"
                        height="100"
                        alt=""
                        className="approach-inside-icon ic"
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
