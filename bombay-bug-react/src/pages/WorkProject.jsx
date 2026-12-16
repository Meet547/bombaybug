import { useLayoutEffect, useMemo, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from '../context/SiteContext'
import { WORK_PROJECTS } from '../data/workData'
import { mergeProjects, projectSlug as studioProjectSlug, withProjectTemplate } from '../studio/projects'
import { imageReplacement, useContentSettings, useImageSettings, useProjectSettings } from '../studio/siteSettings'
import '../styles/work-project.css'

gsap.registerPlugin(ScrollTrigger)

export const projectSlug = studioProjectSlug

export function isVideoUrl(src = '') {
  if (typeof src !== 'string') return false
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src) || src.startsWith('data:video/')
}

function mediaUrl(item) {
  if (!item) return ''
  return typeof item === 'string' ? item : item.url || item.src || ''
}

function MediaItem({ src, alt, className = '' }) {
  const imageSettings = useImageSettings()
  const resolved = imageReplacement(src, imageSettings) || src
  if (!resolved) return null
  if (isVideoUrl(resolved)) {
    return (
      <video
        src={resolved}
        className={className}
        autoPlay
        loop
        muted
        playsInline
        controls={false}
      />
    )
  }
  return <img src={resolved} alt={alt || ''} className={className} loading="eager" decoding="async" />
}

function splitHeadline(headline, fallbackTitle) {
  const raw = String(headline || fallbackTitle || '').trim()
  if (raw.includes('|')) {
    const [lead, ...rest] = raw.split('|')
    return { lead: lead.trim(), accent: rest.join(' ').trim() }
  }
  if (raw.includes('\n')) {
    const [lead, ...rest] = raw.split('\n')
    return { lead: lead.trim(), accent: rest.join(' ').trim() }
  }
  const words = raw.split(/\s+/).filter(Boolean)
  if (words.length <= 1) return { lead: raw, accent: '' }
  const accent = words.pop()
  return { lead: words.join(' '), accent }
}

function ScrubWords({ text }) {
  return String(text || '')
    .split(/(\s+)/)
    .map((part, index) => (part.trim()
      ? <span key={index} className="bb-cs-scrub-word">{part}</span>
      : part))
}

function AsteriskIcon() {
  return (
    <svg className="bb-cs-delivery-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 0v16M0 8h16M2.34 2.34l11.32 11.32M13.66 2.34L2.34 13.66" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function galleryCardClass(index) {
  const mod = index % 4
  if (mod === 0) return 'bb-cs-gallery-item is-big is-big-right'
  if (mod === 1) return 'bb-cs-gallery-item is-small is-small-square is-small-stagger'
  if (mod === 2) return 'bb-cs-gallery-item is-small is-small-tall'
  return 'bb-cs-gallery-item is-big'
}

export default function WorkProject() {
  const { slug } = useParams()
  const pageRef = useRef(null)
  const outcomesRef = useRef(null)
  const { loaderDone } = useSite()
  const studioProjects = useProjectSettings()
  const content = useContentSettings()
  const hideSamples = content['work.hideSampleProjects'] === 'true'
  const hiddenIds = useMemo(() => {
    try { return JSON.parse(content['work.hiddenSampleIds'] || '[]') } catch { return [] }
  }, [content])

  const allProjects = useMemo(() => {
    const base = hideSamples ? [] : WORK_PROJECTS.filter((p) => !hiddenIds.includes(p.id))
    return mergeProjects(studioProjects, base)
  }, [studioProjects, hideSamples, hiddenIds])

  const projectIndex = useMemo(
    () => allProjects.findIndex((p) => projectSlug(p) === slug || String(p.id) === slug),
    [allProjects, slug]
  )
  const rawProject = projectIndex >= 0 ? allProjects[projectIndex] : null
  const project = useMemo(() => withProjectTemplate(rawProject), [rawProject])
  const nextProject = allProjects.length > 1 ? allProjects[(projectIndex + 1) % allProjects.length] : null

  const outcomes = Array.isArray(project?.outcomes) ? project.outcomes.filter((o) => o && (o.title || o.image || o.deliverables?.length)) : []

  useLayoutEffect(() => {
    const root = pageRef.current
    if (!root || !loaderDone || !project) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        root.querySelectorAll('.bb-cs-hero-title, .bb-cs-hero-intro'),
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out', clearProps: 'transform,opacity' }
      )

      root.querySelectorAll('.bb-cs-scrub-text').forEach((block) => {
        const words = block.querySelectorAll('.bb-cs-scrub-word')
        if (!words.length) return
        gsap.fromTo(
          words,
          { color: '#a9b7b5' },
          {
            color: '#046353',
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: { trigger: block, start: 'top 80%', end: 'bottom 45%', scrub: true },
          }
        )
      })

      root.querySelectorAll('.bb-cs-process-line').forEach((line, index) => {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.9,
            delay: index * 0.12,
            ease: 'power2.out',
            scrollTrigger: { trigger: line.closest('.bb-cs-process'), start: 'top 70%', once: true },
          }
        )
      })

      root.querySelectorAll('.bb-cs-process-col').forEach((col, index) => {
        gsap.fromTo(
          col,
          { y: 24 },
          {
            y: 0,
            duration: 0.75,
            delay: index * 0.1,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: col.closest('.bb-cs-process'), start: 'top 90%', once: true },
          }
        )
      })

      root.querySelectorAll('.bb-cs-gallery-item').forEach((card) => {
        gsap.fromTo(
          card,
          { y: 28, scale: 0.985 },
          {
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power2.out',
            clearProps: 'transform,scale',
            scrollTrigger: { trigger: card, start: 'top 95%', once: true },
          }
        )
      })

      let outcomesStage = null
      if (outcomes.length > 1 && window.innerWidth >= 768 && outcomesRef.current) {
        outcomesStage = outcomesRef.current.querySelector('.bb-cs-outcomes-stage')
        const slides = [...outcomesRef.current.querySelectorAll('.bb-cs-outcome-slide')]
        outcomesStage?.classList.add('is-pinned')
        slides.forEach((slide, idx) => {
          gsap.set(slide, { opacity: idx === 0 ? 1 : 0, y: idx === 0 ? 0 : 28, pointerEvents: idx === 0 ? 'auto' : 'none' })
        })
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: outcomesRef.current,
            start: 'top top',
            end: () => `+=${(slides.length - 1) * 700}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        slides.forEach((slide, idx) => {
          if (idx === 0) return
          const prev = slides[idx - 1]
          tl.to(prev, { opacity: 0, y: -24, pointerEvents: 'none', duration: 0.35 })
            .to(slide, { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.35 }, '<0.15')
        })
      }

      const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
      let cancelled = false
      document.fonts?.ready?.then(() => {
        if (!cancelled) ScrollTrigger.refresh()
      })
      return () => {
        cancelled = true
        cancelAnimationFrame(frame)
        outcomesStage?.classList.remove('is-pinned')
      }
    })

    return () => motion.revert()
  }, [loaderDone, project, outcomes.length])

  if (!project) {
    return (
      <section className="bb-cs-hero" style={{ minHeight: '70vh' }}>
        <div className="website-wrapper">
          <h1 className="bb-cs-hero-title">
            <span className="bb-cs-hero-lead">project</span>
            <span className="bb-cs-hero-accent">not found</span>
          </h1>
          <p className="bb-cs-hero-intro">This case study may have been moved or removed.</p>
          <div className="bb-cs-back-wrap" style={{ marginTop: 48 }}>
            <Link to="/work" className="bb-cs-back-link" style={{ color: '#fffbf5' }}>
              ← back to all projects
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const { lead, accent } = splitHeadline(project.headline, project.title)
  const coverSrc = mediaUrl(project.cover) || mediaUrl(project.img) || mediaUrl(project.image)
  const coverAlt = project.cover?.alt || project.coverAlt || project.title
  const askText = (project.ask || project.details || '').trim()
  const processSteps = Array.isArray(project.processSteps) ? project.processSteps.filter((s) => s?.title) : []
  const gallery = Array.isArray(project.gallery) ? project.gallery.filter((g) => mediaUrl(g)) : []
  const resultsText = (project.results || '').trim()
  const quoteText = (project.testimonialQuote || '').trim()
  const nextCover = nextProject ? (mediaUrl(nextProject.cover) || mediaUrl(nextProject.img)) : ''

  return (
    <article ref={pageRef} className="bb-case-study">
      <section className="bb-cs-hero dark-menu">
        <div className="website-wrapper">
          <h1 className="bb-cs-hero-title">
            <span className="bb-cs-hero-lead">{lead}</span>
            {accent && <span className="bb-cs-hero-accent">{accent}</span>}
          </h1>
          {project.desc && <p className="bb-cs-hero-intro">{project.desc}</p>}
          {project.externalHref && (
            <a href={project.externalHref} target="_blank" rel="noopener noreferrer" className="bb-cs-hero-ext">
              visit live project ↗
            </a>
          )}
        </div>
      </section>

      {coverSrc && (
        <section className="bb-cs-media-band dark-menu">
          <MediaItem src={coverSrc} alt={coverAlt} />
        </section>
      )}

      {askText && (
        <section className="bb-cs-delivery is-ask">
          <div className="website-wrapper">
            <div className="bb-cs-delivery-row">
              <div className="bb-cs-delivery-left">
                <div className="bb-cs-delivery-header">
                  <AsteriskIcon />
                  <h2 className="bb-cs-delivery-heading">the <em>ask</em></h2>
                </div>
              </div>
              <div className="bb-cs-delivery-right">
                <p className="bb-cs-scrub-text"><ScrubWords text={askText} /></p>
              </div>
            </div>
          </div>
        </section>
      )}

      {processSteps.length > 0 && (
        <section className="bb-cs-process dark-menu">
          <div className="website-wrapper">
            <h2 className="bb-cs-section-h2 bb-cs-process-header">our creative <em>process</em></h2>
            <div className="bb-cs-process-row">
              {processSteps.map((step, index) => (
                <div key={`${step.title}-${index}`} className={`bb-cs-process-col is-step-${index % 4}`}>
                  <div className="bb-cs-process-wrap">
                    <div className="bb-cs-process-num">{String(index + 1).padStart(2, '0')}</div>
                    <div className="bb-cs-process-name">{step.title}</div>
                  </div>
                  {index < processSteps.length - 1 && <span className="bb-cs-process-line" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="bb-cs-gallery">
          <div className="website-wrapper">
            <div className="bb-cs-gallery-list">
              {gallery.map((item, index) => (
                <div key={`${mediaUrl(item)}-${index}`} className={galleryCardClass(index)}>
                  <div className="bb-cs-gallery-media">
                    <MediaItem src={mediaUrl(item)} alt={item.alt || `${project.title} showcase ${index + 1}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {outcomes.length > 0 && (
        <section ref={outcomesRef} className="bb-cs-outcomes">
          <div className="website-wrapper">
            <div className="bb-cs-outcomes-stage">
              {outcomes.map((item, index) => {
                const outcomeSrc = mediaUrl(item.image)
                const totalLabel = String(outcomes.length).padStart(2, '0')
                const activeLabel = String(index + 1).padStart(2, '0')
                return (
                  <div key={`${item.title}-${index}`} className="bb-cs-outcome-slide">
                    <div className="bb-cs-outcome-left">
                      <h2 className="bb-cs-section-h2">project <em>outcomes</em></h2>
                    </div>
                    <div className="bb-cs-outcome-right">
                      <div className="bb-cs-outcome-stepper" aria-hidden="true">
                        <span className="bb-cs-outcome-step-active">{activeLabel}</span>
                        <span className="bb-cs-outcome-bar" />
                        <span className="bb-cs-outcome-step-total">{totalLabel}</span>
                      </div>
                      <div className="bb-cs-outcome-body">
                        {item.title && <h3 className="bb-cs-outcome-title">{item.title}</h3>}
                        {outcomeSrc && (
                          <div className="bb-cs-outcome-media">
                            <MediaItem src={outcomeSrc} alt={item.image?.alt || item.title || project.title} />
                          </div>
                        )}
                        {Array.isArray(item.deliverables) && item.deliverables.length > 0 && (
                          <div className="bb-cs-outcome-tags">
                            {item.deliverables.map((tag, tagIdx) => (
                              <span key={`${tag}-${tagIdx}`} className="bb-cs-outcome-tag">{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {resultsText && (
        <section className="bb-cs-delivery is-results">
          <div className="website-wrapper">
            <div className="bb-cs-delivery-row">
              <div className="bb-cs-delivery-left">
                <div className="bb-cs-delivery-header">
                  <AsteriskIcon />
                  <h2 className="bb-cs-delivery-heading">the <em>results</em></h2>
                </div>
              </div>
              <div className="bb-cs-delivery-right">
                <p className="bb-cs-scrub-text"><ScrubWords text={resultsText} /></p>
              </div>
            </div>
          </div>
        </section>
      )}

      {quoteText && (
        <section className="bb-cs-feedback">
          <div className="website-wrapper">
            <h2 className="bb-cs-section-h2 bb-cs-feedback-header">feedback that <em>matters</em></h2>
            <div className="bb-cs-feedback-box">
              <span className="bb-cs-feedback-tape is-tr" aria-hidden="true" />
              <span className="bb-cs-feedback-tape is-bl" aria-hidden="true" />
              <svg className="bb-cs-feedback-quote-mark" viewBox="0 0 64 48" fill="currentColor" aria-hidden="true">
                <path d="M26 0H12L0 26v22h24V24H14L26 0zm38 0H50L38 26v22h24V24H52L64 0z" />
              </svg>
              <blockquote className="bb-cs-feedback-quote">{quoteText}</blockquote>
              {(project.testimonialAuthor || project.testimonialRole) && (
                <div className="bb-cs-feedback-meta">
                  {project.testimonialAuthor && <strong>{project.testimonialAuthor}</strong>}
                  {project.testimonialRole && <span>{project.testimonialRole}</span>}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="bb-cs-up-next">
        <div className="website-wrapper">
          {nextProject && (
            <Link to={`/work/${projectSlug(nextProject)}`} className="bb-cs-next-card">
              {nextCover && (
                <div className="bb-cs-next-media">
                  <MediaItem src={nextCover} alt={nextProject.title} />
                </div>
              )}
              <div className="bb-cs-next-bottom">
                <h3 className="bb-cs-next-title">{nextProject.title}</h3>
                {nextProject.desc && <p className="bb-cs-next-desc">{nextProject.desc}</p>}
                {Array.isArray(nextProject.categories) && nextProject.categories.length > 0 && (
                  <div className="bb-cs-next-cats">
                    {nextProject.categories.map((cat) => (
                      <span key={cat} className="bb-cs-next-cat">{cat}</span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          )}
          <div className="bb-cs-back-wrap">
            <Link to="/work" className="bb-cs-back-link">
              <span aria-hidden="true">←</span> back to all projects
            </Link>
          </div>
        </div>
      </section>
    </article>
  )
}
