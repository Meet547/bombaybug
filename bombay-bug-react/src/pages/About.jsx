import { SiteImage, SiteText, SiteLink, siteValue, useContentSettings } from '../studio/siteSettings'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext'
import { useScrollReveals } from '../hooks/useScrollReveals'
import { ABOUT_DATA } from '../data/aboutData'
import '../styles/about-page.css'

gsap.registerPlugin(ScrollTrigger)

const artworkPath = '/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1'
const wrapper = 'w-layout-blockcontainer website-wrapper w-container'
const manifestoImages = [
  ['manifesto1.webp', 736, 981],
  ['manifesto2.webp', 735, 986],
]
const playlistId = '3H3RdI2kpfWuJYzeuCicDq'

export default function About() {
  const content = useContentSettings()
  const pageRef = useRef(null)
  const storyRef = useRef(null)
  const manifestoRef = useRef(null)

  const { loaderDone, openContact } = useSite()
  const [openFaq, setOpenFaq] = useState(-1)

  useScrollReveals(pageRef, [])

  useEffect(() => {
    const story = storyRef.current
    const observer = new IntersectionObserver(([entry]) => {
      story.classList.toggle('in-view', entry.intersectionRatio >= 0.2)
    }, { threshold: 0.2 })
    observer.observe(story)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const manifesto = manifestoRef.current
    if (!manifesto || !loaderDone) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      manifesto.querySelectorAll('.bb-manifesto-line').forEach((block) => {
        const words = block.querySelectorAll('span')
        gsap.to(words, {
          color: '#fffbf5',
          stagger: { each: 0.05 },
          ease: 'none',
          scrollTrigger: {
            trigger: block,
            start: 'top bottom',
            end: `+=${Math.max(300, words.length * 10)}`,
            scrub: true,
          },
        })
      })
    })

    return () => motion.revert()
  }, [loaderDone, content])

  const splitWords = (text) =>
    text.split(/(\s+)/).map((word, index) => word.trim() ? <span key={index}>{word}</span> : word)

  return (
    <div ref={pageRef} className="bb-about-page">
      <section className="about-hero-section" aria-labelledby="bb-about-title">
        <div className={wrapper}>
          <div className="abput-hero-heading-wrap">
            <h1 id="bb-about-title" className="h1-title about-hero-title" data-bb-reveal="bottom">
              <SiteText field="about.hero.title" /><br /><SiteText field="about.hero.second" /> <em className="text-span-37"><SiteText field="about.hero.accent" /></em>
            </h1>
          </div>
          <div className="about-hero-row">
            <div className="about-hero-images" data-bb-reveal="fade">
              <SiteImage className="image-116" src={`${artworkPath}/680371591c79797678a8600b_Tape (2) 1 (2).webp`} alt="" />
              <div className="abput-hero-scroll">
                <SiteImage slot="about-hero-bombay-times" className="abput-hero-scroll-img" src={`${artworkPath}/Bombaytimes-1600.jpg`} alt="Bombay Times newspaper project" fetchPriority="high" />
              </div>
            </div>
            <div className="about-hero-contents" data-bb-reveal="bottom">
              <div className="about-hero-content-wrap"><SiteText field="about.hero.description" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="bb-about-collage" aria-label="Bombay Bug creative work">
        <div className="bb-about-collage-inner">
          <div className="bb-about-collage-heading">
            <h2 data-bb-reveal="" data-bb-reveal-anchor=".bb-about-collage-inner"><SiteText field="about.collage.start" /> <em><SiteText field="about.collage.accent" /></em> <SiteText field="about.collage.end" /></h2>
          </div>
          <div className="bb-about-collage-grid">
            {[
              ['/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/Bombaytimes-1600.jpg', 'Bombay Bug newspaper concept'],
              ['/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/Bombaytab-1600.webp', 'Bombay Bug digital concept'],
              ['/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/LagarSS-500.webp', 'Lagar Wine Yard project'],
              ['/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/AyushPalkarCC-1600.webp', 'Ayush Palkar project'],
              ['/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/BridgeBeautyCC-1600.webp', 'Bridge Beauty project'],
            ].map(([src, alt], i) => <figure className={`bb-about-collage-card bb-about-collage-card-${i + 1}`} key={src} data-bb-reveal=""><SiteImage slot={`about-collage-${i + 1}`} src={src} alt={alt} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" /></figure>)}
          </div>
        </div>
      </section>

      <section className="bb-about-values" aria-labelledby="bb-values-title">
        <div className="bb-about-values-inner">
          <p className="bb-section-label" data-bb-reveal=""><SiteText field="about.values.label" /></p>
          <h2 id="bb-values-title" data-bb-reveal=""><SiteText field="about.values.title" /><br /><em><SiteText field="about.values.accent" /></em></h2>
          <div className="bb-values-grid">
            {ABOUT_DATA.values.map(({ slug, alt }, index) => (
              <article className="bb-value" key={slug} data-bb-reveal="">
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <SiteImage
                  className="bb-value-image"
                  src={`/images/about-values/${slug}.webp`}
                  width="960"
                  height="720"
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                />
                <h3><SiteText field={`about.values.${slug}.title`} /></h3>
                <p><SiteText field={`about.values.${slug}.description`} /></p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bb-about-story disrupt-value-section" aria-labelledby="bb-about-story-title" ref={storyRef}>
        <div className={wrapper}>
          <h2 id="bb-about-story-title" className="h2-title green lw" data-bb-reveal="bottom">
            <SiteText field="about.story.start" /> <em className="text-span-40"><SiteText field="about.story.accent" /></em><br /><SiteText field="about.story.second" /> <em className="text-span-40"><SiteText field="about.story.last" /></em>
          </h2>

          <div className="disrupt-value-row">
            <div className="disrupt-value-left" data-bb-reveal="left">
              <div className="disrupt-value-wrap">
                <div className="bb-about-story-copy disrupt-value-desc">
                  {ABOUT_DATA.disrupt.paragraphs.map((_, index) => <p key={index}><SiteText field={`about.story.paragraph.${index}`} /></p>)}
                </div>
                <div className="disrupt-value-img-wrap">
                  <SiteImage
                    slot="about-story-tablet"
                    className="disrupt-value-img"
                    src={ABOUT_DATA.disrupt.imgs[0].src}
                    srcSet={ABOUT_DATA.disrupt.imgs[0].srcset}
                    sizes="(max-width: 767px) 100vw, 47vw"
                    width="1600"
                    height="1600"
                    loading="lazy"
                    decoding="async"
                    alt="Bombay Bug’s digital design shown on a tablet"
                  />
                </div>
              </div>
            </div>
            <div className="disrupt-value-right" data-bb-reveal="right" data-bb-delay="0.2">
              <ol className="bb-about-principles disrupt-value-right-wrap" aria-label="Our principles">
                {ABOUT_DATA.disrupt.principles.map((principle, index) => (
                  <li key={principle} className="disrupt-value-right-contents">
                    <span className="disrupt-value-right-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span className="disrupt-value-right-text"><SiteText field={`about.story.principle.${index}`} /></span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="our-manfiesto-section bb-about-manifesto dark-menu" aria-labelledby="bb-about-manifesto-title" ref={manifestoRef}>
        <div className={`${wrapper} rmp`}>
          <h2 id="bb-about-manifesto-title" className="h2-title green manfiesto-title" data-bb-reveal="bottom">
            <SiteText field="about.manifesto.start" /> <em className="text-span-42"><SiteText field="about.manifesto.accent" /></em>
          </h2>
          <div className="manfiesto-row-outer">
            {manifestoImages.map(([image, width, height], index) => {
              const reverse = index === 1
              return (
                <div className={`manfiesto-two-col-row${reverse ? ' reverse' : ''}`} key={image}>
                  <div className={`manfiesto-contents${reverse ? ' reverse' : ''}`} data-bb-reveal={reverse ? 'right' : 'left'} data-bb-delay={reverse ? 0.2 : undefined}>
                    <div className={`manfiesto-contents-wrap ${reverse ? 'reverse' : 'mlft'}`}>
                      <p className="bb-manifesto-line manfiesto-text">{splitWords(siteValue(content, `about.manifesto.paragraph.${index}`))}</p>
                    </div>
                  </div>
                  <div className="manfiesto-img-wrap" data-bb-reveal={reverse ? 'left' : 'right'} data-bb-delay={reverse ? undefined : 0.2}>
                    <div className={`manfiesto-image-outer${reverse ? ' reverse' : ''}`}>
                      <SiteImage className="image-119" src={`${artworkPath}/${image}`} width={width} height={height} alt="" loading="lazy" decoding="async" />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="manfiesto-bottom-contents">
            <div className="manfiesto-bottom-contents-wrap" data-bb-reveal="bottom">
              <p className="bb-manifesto-line manfiesto-bottom-text">{splitWords(siteValue(content, 'about.manifesto.paragraph.2'))}</p>
            </div>
            <div className="manfiesto-bottom-img-wrap" data-bb-reveal="bottom">
              <SiteImage className="manfiesto-bottom-img" src={`${artworkPath}/manifesto3.webp`} width="736" height="412" alt="" loading="lazy" decoding="async" />
            </div>
            <div className="manfiesto-next-contents" data-bb-reveal="bottom">
              <p className="bb-manifesto-line manfiesto-next-text">{splitWords(siteValue(content, 'about.manifesto.paragraph.3'))}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="tunes-section" aria-labelledby="bb-about-tunes-title">
        <div className={wrapper}>
          <h2 id="bb-about-tunes-title" className="h2-title green nocaps mc-icons" data-bb-reveal="bottom">
            <span className="text-span-44"><SiteText field="about.tunes.start" /></span> <SiteText field="about.tunes.middle" /> <em className="text-span-45"><SiteText field="about.tunes.accent" /></em>
          </h2>
          <div className="tunes-code bb-about-tunes-code" data-bb-reveal="top">
            <iframe
              title="Bombay Bug’s Spotify playlist"
              src={`https://open.spotify.com/embed/playlist/${playlistId}?theme=0`}
              loading="lazy"
              height="352"
              allow="encrypted-media"
            />
          </div>
          <div className="tunes-btn-wrap" data-bb-reveal="bottom">
            <SiteLink field="about.tunes.url" className="branding-btn-style dark play-more w-inline-block" to={`https://open.spotify.com/playlist/${playlistId}`} target="_blank" rel="noreferrer">
              <span className="branding-btn-style-flex">
                <span className="branding-btn-style-text"><SiteText field="about.tunes.label" /></span>
                <SiteImage className="branding-btn-style-arrow ply" src={`${artworkPath}/67ef8759d3158202b57479f0_Arrow%201%20(1).webp`} alt="" />
              </span>
            </SiteLink>
          </div>
        </div>
      </section>

      <section className="site-faq-section bb-about-faq" aria-labelledby="bb-about-faq-title">
        <div className={wrapper}>
          <div className="site-faq-flex">
            <div className="site-faq-left">
              <div className="site-faq-left-wrap">
                <h2 id="bb-about-faq-title" className="h2-title green">
                  <span data-bb-reveal="bottom"><SiteText field="about.faq.first" /></span>{' '}
                  <span data-bb-reveal="bottom" data-bb-delay="0.1"><SiteText field="about.faq.second" /></span>{' '}
                  <em className="text-span-46" data-bb-reveal="bottom" data-bb-delay="0.2"><SiteText field="about.faq.accent" /></em>
                </h2>
              </div>
            </div>
            <div className="site-faq-right" data-bb-reveal="bottom">
              <div className="site-faq-right-wrap">
                {ABOUT_DATA.faqs.map((faq, index) => {
                  const isOpen = openFaq === index
                  const answerId = `bb-about-answer-${index}`
                  return (
                    <div className="bb-about-faq-item faq-block" key={faq.q}>
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={answerId}
                          className="faq-heading"
                          onClick={() => setOpenFaq(isOpen ? -1 : index)}
                        >
                          <span className="faq-headng-text"><SiteText field={`about.faq.${index}.question`} /></span>
                          <span aria-hidden="true" className="plus-btn"><span className="plusline" /><span className="plusline cross" /></span>
                        </button>
                      </h3>
                      <div id={answerId} className="bb-about-faq-answer" aria-hidden={!isOpen}>
                        <div><p><SiteText field={`about.faq.${index}.answer`} /></p></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="work-with-us-section dark-menu get" aria-labelledby="bb-about-invitation-title">
        <div className={wrapper}>
          <div className="work-with-us-inner">
            <div className="work-with-us-left">
              <div className="div-block-191 full ext">
                <h2 id="bb-about-invitation-title" className="h2-title bring-title short" data-bb-reveal="left">
                  <span className="text-span-47"><SiteText field="about.invitation.first" /><br /><SiteText field="about.invitation.second" /> </span><em className="text-span-36 block"><SiteText field="about.invitation.accent" /></em>
                </h2>
              </div>
            </div>
            <div className="work-with-us-right more" data-bb-reveal="right" data-bb-delay="0.1">
              <SiteLink
                field="about.invitation.url"
                to="/contact-us"
                className="web-border-btn w-inline-block"
                onOriginalClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  openContact()
                }}
              >
                <span className="web-border-btn-flex">
                  <span className="web-border-btn-text"><SiteText field="about.invitation.label" /></span>
                  <SiteImage className="web-border-btn-icon" src={`${artworkPath}/6802648d764d3fafec240390_Arrow%201%20(4).webp`} alt="" />
                </span>
              </SiteLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
