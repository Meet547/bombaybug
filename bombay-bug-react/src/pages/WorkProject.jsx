import { useMemo, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { WORK_PROJECTS } from '../data/workData'
import { useScrollReveals } from '../hooks/useScrollReveals'
import { useContentSettings, useProjectSettings } from '../studio/siteSettings'

export function projectSlug(project) {
  if (project?.slug && typeof project.slug === 'string') return project.slug
  return String(project?.title || project?.id || 'project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'project'
}

export function isVideoUrl(src = '') {
  if (typeof src !== 'string') return false
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src) || src.startsWith('data:video/')
}

function mediaUrl(item) {
  if (!item) return ''
  return typeof item === 'string' ? item : item.url || ''
}

function MediaItem({ src, alt, className = '' }) {
  if (!src) return null
  if (isVideoUrl(src)) {
    return (
      <video
        src={src}
        className={className}
        autoPlay
        loop
        muted
        playsInline
        controls={false}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    )
  }
  return <img src={src} alt={alt || ''} className={className} loading="lazy" />
}

export default function WorkProject() {
  const { slug } = useParams()
  const pageRef = useRef(null)
  const studioProjects = useProjectSettings()
  const content = useContentSettings()
  const hideSamples = content['work.hideSampleProjects'] === 'true'
  const hiddenIds = useMemo(() => {
    try { return JSON.parse(content['work.hiddenSampleIds'] || '[]') } catch { return [] }
  }, [content])

  const allProjects = useMemo(() => {
    const base = hideSamples ? [] : WORK_PROJECTS.filter((p) => !hiddenIds.includes(p.id))
    return [...studioProjects, ...base]
  }, [studioProjects, hideSamples, hiddenIds])

  const projectIndex = useMemo(
    () => allProjects.findIndex((p) => projectSlug(p) === slug || p.id === slug),
    [allProjects, slug]
  )
  const project = projectIndex >= 0 ? allProjects[projectIndex] : null
  const nextProject = allProjects.length > 1 ? allProjects[(projectIndex + 1) % allProjects.length] : null

  useScrollReveals(pageRef, [slug, project?.id])

  if (!project) {
    return (
      <section className="work-project-page" style={{ minHeight: '70vh', padding: '140px 5vw 80px', background: '#0a221d', color: '#f6f2eb' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', marginBottom: 16 }}>Project not found</h1>
          <p style={{ opacity: 0.78, marginBottom: 32 }}>This case study may have been moved or removed.</p>
          <Link to="/work" className="button is-secondary" style={{ display: 'inline-block' }}>
            Back to all work
          </Link>
        </div>
      </section>
    )
  }

  const titleWords = String(project.title || '').trim().split(/\s+/)
  const lastWord = titleWords.length > 1 ? titleWords.pop() : ''
  const leadWords = titleWords.join(' ')
  const coverSrc = mediaUrl(project.cover) || mediaUrl(project.img) || mediaUrl(project.image)
  const coverAlt = project.cover?.alt || project.title
  const gallery = Array.isArray(project.gallery) ? project.gallery : []
  const paragraphs = String(project.details || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <article ref={pageRef} className="work-project-page" style={{ background: '#0a221d', color: '#f6f2eb' }}>
      <header style={{ padding: '148px 5vw 48px', maxWidth: 1320, margin: '0 auto' }}>
        <h1 data-reveal="up" style={{ fontSize: 'clamp(3.2rem, 8vw, 6.8rem)', lineHeight: 0.94, letterSpacing: '-0.03em', margin: '0 0 28px', fontWeight: 700 }}>
          <span>{leadWords}</span>
          {lastWord && (
            <>
              <br />
              <em style={{ fontFamily: 'var(--font-serif, Georgia, serif)', fontWeight: 400, fontStyle: 'italic', color: '#c4d88c' }}>
                {lastWord}
              </em>
            </>
          )}
        </h1>

        <p data-reveal="up" style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.35rem)', lineHeight: 1.5, maxWidth: 560, opacity: 0.9, margin: '0 0 40px' }}>
          {project.desc}
        </p>

        <div data-reveal="fade" style={{ borderTop: '1px solid rgba(246,242,235,0.2)', paddingTop: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <Link to="/work" style={{ color: '#c4d88c', textDecoration: 'none', fontSize: 14, marginRight: 8 }}>
              ← All Work
            </Link>
            {project.industry && (
              <span style={{ fontSize: 13, padding: '4px 12px', borderRadius: 999, border: '1px solid rgba(246,242,235,0.22)' }}>
                {project.industry}
              </span>
            )}
            {(project.categories || []).map((cat) => (
              <span key={cat} style={{ fontSize: 13, padding: '4px 12px', borderRadius: 999, background: 'rgba(196,216,140,0.12)', color: '#c4d88c' }}>
                {cat}
              </span>
            ))}
          </div>

          {project.externalHref && (
            <a
              href={project.externalHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#c4d88c', textDecoration: 'underline', fontSize: 14 }}
            >
              Visit live project ↗
            </a>
          )}
        </div>
      </header>

      {coverSrc && (
        <section data-reveal="up" style={{ padding: '0 5vw 72px', maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ borderRadius: 20, overflow: 'hidden', aspectRatio: '16 / 9', background: '#071814' }}>
            <MediaItem src={coverSrc} alt={coverAlt} />
          </div>
        </section>
      )}

      {(paragraphs.length > 0 || gallery.length > 0) && (
        <section style={{ padding: '0 5vw 96px', maxWidth: 1280, margin: '0 auto' }}>
          {paragraphs.length > 0 && (
            <div data-reveal="up" style={{ maxWidth: 760, marginBottom: gallery.length ? 64 : 0, display: 'grid', gap: 20, fontSize: '1.125rem', lineHeight: 1.7, opacity: 0.9 }}>
              {paragraphs.map((text, i) => (
                <p key={i} style={{ margin: 0 }}>{text}</p>
              ))}
            </div>
          )}

          {gallery.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
              {gallery.map((item, i) => {
                const src = mediaUrl(item)
                const alt = item?.alt || `${project.title} ${i + 1}`
                return (
                  <div key={i} data-reveal="up" style={{ borderRadius: 16, overflow: 'hidden', aspectRatio: '4 / 3', background: '#071814' }}>
                    <MediaItem src={src} alt={alt} />
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {nextProject && (
        <footer style={{ borderTop: '1px solid rgba(246,242,235,0.12)', padding: '56px 5vw 88px', maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.65, marginBottom: 10 }}>
            Next Project
          </div>
          <Link
            to={`/work/${projectSlug(nextProject)}`}
            style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: '#c4d88c', textDecoration: 'none', fontWeight: 600 }}
          >
            {nextProject.title} →
          </Link>
        </footer>
      )}
    </article>
  )
}
