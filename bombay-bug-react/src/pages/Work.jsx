import { projectContentKey } from '../studio/content'
import { SiteImage, SiteText, imageReplacement, siteValue, useContentSettings, useImageSettings, useProjectSettings } from '../studio/siteSettings'
import { useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import RiveThumb from '../components/RiveThumb'
import { projectSlug } from './WorkProject'
import { mergeProjects } from '../studio/projects'
import { useSite } from '../context/SiteContext'
import { useScrollReveals } from '../hooks/useScrollReveals'
import { WORK_CATEGORIES, WORK_INDUSTRIES, WORK_PROJECTS } from '../data/workData'

export default function Work() {
  const pageRef = useRef(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const content = useContentSettings()
  const imageSettings = useImageSettings()
  const studioProjects = useProjectSettings()
  const hideSamples = content['work.hideSampleProjects'] === 'true'
  const hiddenIds = useMemo(() => {
    try { return JSON.parse(content['work.hiddenSampleIds'] || '[]') } catch { return [] }
  }, [content])
  const visibleSamples = useMemo(
    () => (hideSamples ? [] : WORK_PROJECTS.filter((p) => !hiddenIds.includes(p.id))),
    [hideSamples, hiddenIds]
  )

  const [openDropdown, setOpenDropdown] = useState(null) // 'industry' | 'service' | null
  const [activePanel, setActivePanel] = useState('industry')
  const toggleDropdown = (panel) => {
    setOpenDropdown((prev) => {
      const next = prev === panel ? null : panel
      if (next) setActivePanel(next)
      return next
    })
  }
  const [hoveredId, setHoveredId] = useState(null)
  const [focusedId, setFocusedId] = useState(null)
  const [cursorVisible, setCursorVisible] = useState(false)
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 })

  const selectedIndustry = searchParams.get('industry') || ''
  const selectedService = searchParams.get('service') || ''

  const industries = useMemo(() => {
    const custom = studioProjects.map(p => p.industry).filter(Boolean)
    return Array.from(new Set([...visibleSamples.map(p => p.industry).filter(Boolean), ...custom]))
  }, [studioProjects, visibleSamples])

  const categories = useMemo(() => {
    const custom = studioProjects.flatMap(p => p.categories || []).filter(Boolean)
    return Array.from(new Set([...visibleSamples.flatMap(p => p.categories || []).filter(Boolean), ...custom]))
  }, [studioProjects, visibleSamples])

  const filteredProjects = useMemo(() => {
    const all = mergeProjects(studioProjects, visibleSamples)
    return all.filter((project) => {
      const matchInd =
        !selectedIndustry ||
        project.industry?.toLowerCase() === selectedIndustry.toLowerCase()
      const matchCat =
        !selectedService ||
        project.categories?.some((c) => c.toLowerCase() === selectedService.toLowerCase())
      return matchInd && matchCat
    })
  }, [studioProjects, hideSamples, selectedIndustry, selectedService])

  useScrollReveals(pageRef, [selectedIndustry, selectedService])

  const selectIndustry = (ind) => {
    const next = new URLSearchParams(searchParams)
    if (selectedIndustry.toLowerCase() === ind.toLowerCase()) {
      next.delete('industry')
    } else {
      next.set('industry', ind)
    }
    setSearchParams(next)
  }

  const selectService = (cat) => {
    const next = new URLSearchParams(searchParams)
    if (selectedService.toLowerCase() === cat.toLowerCase()) {
      next.delete('service')
    } else {
      next.set('service', cat)
    }
    setSearchParams(next)
  }

  const clearFilters = () => {
    setSearchParams({})
    setOpenDropdown(null)
  }

  const getLayoutClasses = (index) => {
    const pos = index + 1
    if ([1, 4, 7, 13, 16].includes(pos)) return 'big'
    if ([2, 6, 8, 12, 14].includes(pos)) return 'small scale'
    return 'small'
  }

  return (
    <div
      ref={pageRef}
      className="bb-work-page"
      onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
    >
      <section className="website-work-hero-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="website-work-inner">
            <div data-bb-reveal="fade" className="website-work-left">
              <h1 className="h1-title v2 short">
                <SiteText field="work.heading.start" /> <span className="text-span-23"><SiteText field="work.heading.accent" /></span>
              </h1>
            </div>

            <div data-bb-reveal="fade" className="website-work-right">
              <div className="website-work-right-wrap">
                <div className="work-filter-text"><SiteText field="work.filter" /></div>
                <button
                  type="button"
                  className={`work-filter-dropdown industry${openDropdown === 'industry' ? ' active' : ''}`}
                  onClick={() => toggleDropdown('industry')}
                >
                  <div className="work-filter-dp-text">
                    {selectedIndustry || 'Industry'}
                  </div>
                </button>
                <button
                  type="button"
                  className={`work-filter-dropdown service${openDropdown === 'service' ? ' active' : ''}`}
                  onClick={() => toggleDropdown('service')}
                >
                  <div className="work-filter-dp-text">
                    {selectedService || 'Service'}
                  </div>
                </button>
                {(selectedIndustry || selectedService) && (
                  <button
                    type="button"
                    className="cat-btn work-filter-clear"
                    onClick={clearFilters}
                  >
                    Clear ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className={`website-work-categories${openDropdown ? ' open' : ''}`} aria-hidden={!openDropdown}>
            <div className="website-work-categories__inner">
              <div className={`website-work-industry${activePanel === 'industry' ? ' open' : ''}`}>
              <div className="ww-list-wrap w-dyn-list">
                <div role="list" className="ww-list-listing w-dyn-items">
                  {industries.map((ind) => (
                    <div key={ind} role="listitem" className="ww-list-item w-dyn-item">
                      <button
                        type="button"
                        className={`cat-btn${selectedIndustry.toLowerCase() === ind.toLowerCase() ? ' is-selected' : ''}`}
                        onClick={() => selectIndustry(ind)}
                      >
                        {ind}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={`website-work-cat${activePanel === 'service' ? ' open' : ''}`}>
              <div className="ww-list-wrap w-dyn-list">
                <div role="list" className="ww-list-listing w-dyn-items">
                  {categories.map((cat) => (
                    <div key={cat} role="listitem" className="ww-list-item w-dyn-item">
                      <button
                        type="button"
                        className={`cat-btn${selectedService.toLowerCase() === cat.toLowerCase() ? ' is-selected' : ''}`}
                        onClick={() => selectService(cat)}
                      >
                        {cat}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      </section>

      <section className="work-listing-section">
        <div className="w-layout-blockcontainer website-wrapper w-container">
          <div className="work-listing-section-wrap w-dyn-list">
            {filteredProjects.length === 0 ? (
              <div style={{ padding: '64px 0', textAlign: 'center' }}>
                <h2 className="h3-title" style={{ marginBottom: 16 }}>
                  No projects match that exact combination yet.
                </h2>
                <button type="button" className="bb-cta-btn" onClick={clearFilters}>
                  Show all 17 case studies
                </button>
              </div>
            ) : (
              <div role="list" className="work-listing-section-listing w-dyn-items">
                {filteredProjects.map((project, idx) => (
                  <div
                    key={project.id}
                    role="listitem"
                    data-bb-reveal=""
                    className={`work-post-item w-dyn-item ${getLayoutClasses(idx)}`}
                  >
                    <div className="work-post-item-wrap">
                      <div
                        className="work-post-media"
                        role="button"
                        tabIndex={0}
                        aria-label={`Open ${siteValue(content, projectContentKey(project) + ".title", project.title)} project`}
                        onFocus={() => setFocusedId(project.id)}
                        onBlur={() => setFocusedId(null)}
                        onMouseEnter={() => {
                          setCursorVisible(true)
                          setHoveredId(project.id)
                        }}
                        onMouseLeave={() => {
                          setCursorVisible(false)
                          setHoveredId(null)
                        }}
                        onClick={() => navigate('/work/' + projectSlug(project))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            navigate('/work/' + projectSlug(project))
                          }
                        }}
                      >
                        <SiteImage
                          src={project.img}
                          srcSet={project.srcset || undefined}
                          sizes={project.sizes || undefined}
                          loading={idx < 2 ? 'eager' : 'lazy'}
                          decoding="async"
                          alt={project.title}
                          className="work-post-media-img"
                        />
                        {project.rive && !imageReplacement(project.img, imageSettings) && (
                          <RiveThumb
                            src={project.rive.src}
                            stateMachine={project.rive.stateMachine}
                            artboard={project.rive.artboard}
                            fit={project.rive.fit}
                            alignment={project.rive.alignment}
                            active={hoveredId === project.id || focusedId === project.id}
                          />
                        )}
                      </div>

                      <div className="work-post-contents">
                        <button
                          type="button"
                          className="work-post-title-link w-inline-block"
                          onClick={() => navigate('/work/' + projectSlug(project))}
                          style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer' }}
                        >
                          <h2 className="h3-title"><SiteText field={projectContentKey(project) + ".title"} fallback={project.title} /></h2>
                        </button>
                        <div className="work-post-desc w-richtext">
                          <p><SiteText field={projectContentKey(project) + ".description"} fallback={project.desc} /></p>
                        </div>
                        <div className="work-post-cat-list-wrap w-dyn-list">
                          <div role="list" className="work-post-cat-list w-dyn-items">
                            {project.categories.map((cat) => (
                              <div key={cat} role="listitem" className="work-post-cat-item w-dyn-item">
                                <button
                                  type="button"
                                  className="work-post-cat-link"
                                  onClick={() => selectService(cat)}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                >
                                  {cat}
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <div
        className="custom-cursor"
        style={{
          left: `${cursorPos.x}px`,
          top: `${cursorPos.y}px`,
          opacity: cursorVisible ? 1 : 0,
          transform: `translate(-50%, -50%) scale(${cursorVisible ? 1 : 0.8})`,
        }}
      >
        View Work
      </div>
    </div>
  )
}
