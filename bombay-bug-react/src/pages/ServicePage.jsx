import { SiteImage, SiteLink, SiteText, textProps, useContentSettings } from '../studio/siteSettings'
import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext'
import { SERVICE_STICKER, SERVICES_DATA } from '../data/servicesData'
import '../styles/service-page.css'

gsap.registerPlugin(ScrollTrigger)

const wrapper = 'w-layout-blockcontainer website-wrapper w-container'
const artwork = '/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1'
const darkArrow = artwork + '/67ef8759d3158202b57479f0_Arrow%201%20(1).webp'
const lightArrow = artwork + '/6802648d764d3fafec240390_Arrow%201%20(4).webp'
const revealOffset = {
  fade: { x: 0, y: 0 },
  bottom: { x: 0, y: 100 },
  left: { x: -100, y: 0 },
  right: { x: 100, y: 0 },
}

function ServiceImage({ image, slot, className, eager = false }) {
  return (
    <SiteImage
      {...image}
      slot={slot}
      className={className}
      alt=""
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
    />
  )
}

function ContactLink({ children, field, light = false }) {
  const style = light ? 'web-border-btn' : 'branding-btn-style'
  return (
    <SiteLink field={field} to="/contact-us" className={style + (light ? '' : ' dark big') + ' w-inline-block'}>
      <span className={style + '-flex'}>
        <span className={style + '-text'}>{children}</span>
        <SiteImage className={style + (light ? '-icon' : '-arrow')} src={light ? lightArrow : darkArrow} alt="" />
      </span>
    </SiteLink>
  )
}

function ServiceArrow({ delay }) {
  return (
    <span className="all-services-arrow w-embed" aria-hidden="true" data-service-reveal="right" data-delay={delay}>
      <svg width="44" height="43" viewBox="0 0 44 43">
        <path
          d="M5.47288 1.06813C4.30131 -0.10344 2.40182 -0.10344 1.23024 1.06813C0.0586693 2.23971 0.0586693 4.1392 1.23024 5.31077L5.47288 1.06813ZM40.0249 42.8628C41.6818 42.8628 43.0249 41.5196 43.0249 39.8628L43.0249 12.8628C43.0249 11.2059 41.6818 9.86279 40.0249 9.86279C38.368 9.86279 37.0249 11.2059 37.0249 12.8628V36.8628H13.0249C11.368 36.8628 10.0249 38.2059 10.0249 39.8628C10.0249 41.5196 11.368 42.8628 13.0249 42.8628L40.0249 42.8628ZM1.23024 5.31077L37.9036 41.9841L42.1462 37.7415L5.47288 1.06813L1.23024 5.31077Z"
          fill="currentColor"
        />
      </svg>
    </span>
  )
}

function Deliverable({ item, field, slot, content }) {
  return (
    <div className="ww-deliver-list-item">
      <div className="ww-deliver-list-item-link">
        <div className="ww-deliver-list-item-contents">
          <span className="ww-contents-number">{item.num}</span>
          <span className="ww-contents-title"><SiteText field={field + ".title"} /></span>
        </div>
        <div className="ww-deliver-list-item-image" aria-hidden="true">
          <div className="ww-deliver-list-item-image-img-wrap">
            <ServiceImage image={item.image} slot={slot} className="ww-deliver-list-item-image-img" />
          </div>
          <div className={['ww-deliver-list-item-image-info', item.theme].filter(Boolean).join(' ')}>
            <div className="ww-deliver-list-item-image-row">
              <span className={['ww-deliver-list-item-image-number', item.numberTheme].filter(Boolean).join(' ')}>
                {item.num}
              </span>
              <span className="ww-deliver-list-item-image-info-title" {...textProps(content, field + ".label", item.label)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Manifesto({ paragraphs, field, content }) {
  return paragraphs.map((paragraph, i) => (
    <p key={i}>
      {content[field + i] != null
        ? content[field + i].split(/(\s+)/).map((word, index) => word.trim()
          ? <span className="bb-service-word" key={index}>{word}</span>
          : word)
        : paragraph.map((part, j) => {
        if (part.lineBreak) return <br key={j} />
        const Line = part.emphasis ? 'em' : Fragment
        const words = part.text.split(/(\s+)/).map((word, k) =>
          word.trim() ? <span className="bb-service-word" key={k}>{word}</span> : word
        )
        return <Line key={j} {...(part.emphasis ? { className: 'italic-text-2' } : {})}>{words}</Line>
      })}
    </p>
  ))
}

export default function ServicePage({ serviceKey }) {
  const content = useContentSettings()
  const { loaderDone } = useSite()
  const data = SERVICES_DATA[serviceKey]
  const field = serviceKey + '.'
  const isBranding = serviceKey === 'branding'
  const iconClass = ['cat-icon', data.createIconStyle].filter(Boolean).join(' ')
  const pageRef = useRef(null)
  const manifestoRef = useRef(null)
  const processRef = useRef(null)
  const trackRef = useRef(null)
  const shapeRef = useRef(null)

  useLayoutEffect(() => {
    if (!loaderDone) return

    const process = processRef.current
    const track = trackRef.current
    const shape = shapeRef.current
    const manifesto = manifestoRef.current
    const words = manifesto.querySelectorAll('.bb-service-word')
    const reveals = pageRef.current.querySelectorAll('[data-service-reveal]')
    const motion = gsap.matchMedia()

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(words, { color: '#a9b7b5' }, {
        color: '#046353',
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: {
          trigger: manifesto,
          start: 'top 70%',
          end: () => `+=${Math.max(300, words.length * 10)}`,
          scrub: true,
        },
      })

      const distance = () => Math.max(0, track.scrollWidth - process.clientWidth)
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: process,
          start: 'top 110px',
          end: () => `+=${Math.max(1, distance())}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      gsap.fromTo(shape, { width: '0%' }, {
        width: '125vw',
        ease: 'none',
        scrollTrigger: {
          trigger: process,
          start: 'top center',
          end: 'bottom center',
          scrub: true,
        },
      })

      gsap.set(reveals, { opacity: 0 })
      reveals.forEach(element => {
        gsap.fromTo(element, revealOffset[element.dataset.serviceReveal], {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 1,
          delay: Number(element.dataset.delay || 0),
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: element, start: 'top bottom', once: true },
        })
      })
    })

    // The intrinsic card widths depend on the display font.
    let active = true
    document.fonts.ready.then(() => {
      if (active) ScrollTrigger.refresh()
    })

    return () => {
      active = false
      motion.revert()
    }
  }, [loaderDone, serviceKey, content])

  return (
    <div ref={pageRef} className={`bb-service-page bb-service-${serviceKey}`}>
      <section className="website-service-hero-section">
        <div className={wrapper}>
          <div className="website-service-hero-row">
            <div className="website-service-hero-contents">
              <div data-service-reveal="bottom" className="wsc-wrap">
                <h1 className="wsh-title">
                  {data.heroLines.slice(0, -1).map((line, index) => <span className="wsh-name" key={line}><SiteText field={field + "hero.line." + index} />{' '}</span>)}
                  <span className="changing-texts wsh-name"><SiteText field={field + "hero.line." + (data.heroLines.length - 1)} /></span>
                </h1>
                <div
                  className={`wsh-intro ${isBranding ? 'short' : 'hms'}`}
                  {...textProps(content, field + "heroIntro", data.heroIntro)}
                />
              </div>
            </div>
            <div data-service-reveal="bottom" data-delay="0.2" className="website-service-hero-images">
              <div className="wsi-wrap">
                <ServiceImage image={{ src: SERVICE_STICKER }} className="wsh-sticker" />
                <ServiceImage image={data.heroImage} slot={`service:${serviceKey}.heroImage`} className="wsh-image" eager />
              </div>
              <div className="wsh-intro short mob" {...textProps(content, field + "heroIntro", data.heroIntro)} />
            </div>
          </div>
        </div>
      </section>

      <section className="creating-service-section">
        <div className={wrapper}>
          <div className="creating-service-inner">
            <div className="creating-service-top">
              <div data-service-reveal="fade" className="cst-left">
                <div className="cst-intfro"><SiteText field={field + "createIntro"} /></div>
              </div>
              <div data-service-reveal="fade" data-delay="0.2" className="cst-right">
                <ServiceImage image={data.createIcon} slot={`service:${serviceKey}.createIcon`} className={iconClass} />
              </div>
            </div>
            <div data-service-reveal="fade" data-delay="0.2" className={isBranding ? 'cst-anim-text' : 'cst-anim-text short'}>
              <div ref={manifestoRef} className="cst-anim-text-wrap w-richtext">
                <Manifesto paragraphs={data.manifesto} field={field + "manifesto."} content={content} />
              </div>
            </div>
            <div className="creating-service-bottom">
              <div data-service-reveal="bottom" className="csb-image">
                <div className="csb-img-wrap">
                  <ServiceImage image={data.createImage} slot={`service:${serviceKey}.createImage`} className="csb-img" />
                </div>
              </div>
              <div data-service-reveal="bottom" data-delay="0.2" className="csb-contetns">
                <div className="csb-contents-wrap">
                  <div className="csb-descrition" {...textProps(content, field + "createDescription", data.createDescription)} />
                  <div className="csb-btn-wrap">
                    <ContactLink field={field + "createUrl"}><SiteText field={field + "createButton"} /></ContactLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="what-we-deliver-section">
        <div className={wrapper}>
          <div className="ww-deliver-row">
            <div className="ww-deliver-left">
              <div data-service-reveal="bottom" className="ww-deliver-header">
                <h2 className="h2-title green ed-header-title" {...textProps(content, field + "deliverTitle", data.deliverTitle)} />
                <div className="ww-deliver-intro"><SiteText field={field + "deliverIntro"} /></div>
              </div>
              <div data-service-reveal="fade" data-delay="0.1" className="ww-deliver-lists">
                {data.deliverItems.map((item, i) => <Deliverable item={item} field={field + "deliver." + item.num} slot={`service:${serviceKey}.deliverItems.${i}.image`} content={content} key={item.num} />)}
              </div>
            </div>
            <div data-service-reveal="bottom" data-delay="0.2" className="ww-deliver-right">
              <div className="ww-deliver-right-wrap">
                <ServiceImage image={data.deliverImage} slot={`service:${serviceKey}.deliverImage`} className="ww-deliver-right-img" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="creativity-section dark-menu">
        <div className={wrapper}>
          <div className="creativity-inner">
            <div className={isBranding ? 'creativity-header' : 'creativity-header full'}>
              <h2 data-service-reveal="bottom" className="h2-title creativity-title" {...textProps(content, field + "creativityTitle", data.creativityTitle)} />
            </div>
            <div className="creativity-row">
              {data.creativityItems.map((item, i) => (
                <div
                  className={item.contentStyle === 'exshort' ? 'creativity-column last' : 'creativity-column'}
                  data-service-reveal="left"
                  data-delay={0.2 * (i + 1)}
                  key={item.title}
                >
                  <div className="creativity-icon-wrap">
                    <div className="ciw-icon-wrap">
                      <ServiceImage image={item.image} slot={`service:${serviceKey}.creativityItems.${i}.image`} className="image-115" />
                    </div>
                  </div>
                  <div className={['creativity-content-wrap', item.contentStyle].filter(Boolean).join(' ')}>
                    <h3 className={item.contentStyle === 'short' ? 'cretivity-column-title full' : 'cretivity-column-title'}><SiteText field={field + "creativity." + i + ".title"} /></h3>
                    <div className="cretivity-column-text" {...textProps(content, field + "creativity." + i + ".description", item.description)} />
                  </div>
                </div>
              ))}
              {serviceKey !== 'automation' && <div className="creativity-column last" aria-hidden="true" />}
            </div>
          </div>
        </div>
      </section>

      <section className="process-journey-section">
        <div className={wrapper}>
          <div className="process-journey-header">
            <h2 data-service-reveal="bottom" className="h2-title green process-journey-title" {...textProps(content, field + "processTitle", data.processTitle)} />
          </div>
        </div>
        <div className="section-service-process-step">
          <div className="service-process-holder">
            <div className="journey-process-wrap">
              <div className="scroll-fixed">
                <div ref={processRef} className="step-scroll">
                  <div ref={shapeRef} className="scrollwhite-shape" aria-hidden="true" />
                  <ol ref={trackRef} className="horizontal-scroll-wrap">
                    {data.processSteps.map(step => (
                      <li className="scroll-card" key={step.num}>
                        <div className="step-count-no" aria-hidden="true">
                          <div className="stepnmbr">{step.num}</div>
                        </div>
                        <div className="step-title-wrap">
                          <div className="vertical-text" {...textProps(content, field + "process." + step.num, step.title)} />
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="all-services-section">
        <div className={wrapper}>
          <div className="all-services-inner">
            <div data-service-reveal="fade" className="all-services-title" role="heading" aria-level="2"><SiteText field={field + "otherServicesTitle"} /></div>
            <div className="all-services-row">
              {data.otherServices.map((service, i) => (
                <div className="all-servive-outer" key={service.to}>
                  <SiteLink field={field + "other." + i + ".url"} to={service.to} className="all-services-link w-inline-block">
                    <span data-service-reveal="left" className="all-services-text"><SiteText field={field + "other." + i + ".label"} /></span>
                    <ServiceArrow delay={i < 2 ? 0.1 : 0} />
                  </SiteLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="work-with-us-section dark-menu">
        <div className={wrapper}>
          <div className="work-with-us-inner">
            <div className="work-with-us-left">
              <div className="div-block-191">
                <h2
                  data-service-reveal="left"
                  className={`h2-title bring-title${isBranding ? '' : ' full'}`}
                  {...textProps(content, field + "ctaTitle", data.ctaTitle)}
                />
              </div>
            </div>
            <div data-service-reveal="right" data-delay="0.1" className="work-with-us-right">
              <ContactLink light field={field + "ctaUrl"}><SiteText field={field + "ctaButton"} /></ContactLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
