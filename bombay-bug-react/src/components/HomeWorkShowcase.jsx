import { projectContentKey } from '../studio/content'
import { SiteImage, SiteLink, SiteText, imageReplacement, siteValue, useContentSettings, useImageSettings } from '../studio/siteSettings'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../context/SiteContext'
import { HOME_SELECTED_WORKS as projects } from '../data/homeData'
import { WORK_CATEGORIES } from '../data/workData'
import '../styles/home-work-showcase.css'

const HOLD = 0.16
const SCROLL_PER_PROJECT = 0.81
const lastProject = projects.length - 1
const runway = HOLD * 2 + SCROLL_PER_PROJECT * lastProject
const clampIndex = (index) => Math.max(0, Math.min(lastProject, index))

export default function HomeWorkShowcase() {
  const { setActiveCaseStudy } = useSite()
  const content = useContentSettings()
  const imageSettings = useImageSettings()
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const buttonsRef = useRef([])
  const goToProject = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoverIndex, setHoverIndex] = useState(null)
  const [focusIndex, setFocusIndex] = useState(null)
  const previewIndex = hoverIndex ?? focusIndex ?? activeIndex
  const preview = projects[previewIndex]

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const canvas = canvasRef.current
    const buttons = [...buttonsRef.current]
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    let stop = () => {}

    function configure() {
      stop()
      stop = () => {}
      if (!motion.matches) return

      let cancelled = false
      let started = false
      let nearby = false
      let scene
      let frame = 0
      let width = 0
      let height = 0
      let lastProgress = -1
      let currentIndex = -1

      function render() {
        frame = 0
        if (!scene) return
        const nextWidth = stage.clientWidth
        const nextHeight = stage.clientHeight
        if (!nextWidth || !nextHeight) return

        const resized = nextWidth !== width || nextHeight !== height
        if (resized) {
          width = nextWidth
          height = nextHeight
          scene.resize(width, height)
        }

        const scrolledFrames = -section.getBoundingClientRect().top / height
        const progress = clampIndex((scrolledFrames - HOLD) / SCROLL_PER_PROJECT)
        if (!resized && progress === lastProgress) return
        lastProgress = progress
        scene.render(progress, buttons)

        const nextIndex = Math.round(progress)
        if (nextIndex !== currentIndex) {
          currentIndex = nextIndex
          setActiveIndex(nextIndex)
          buttons.forEach((button, index) => { button.tabIndex = index === nextIndex ? 0 : -1 })
        }
      }

      function requestRender() {
        if (scene && nearby && !frame) frame = requestAnimationFrame(render)
      }

      const resize = new ResizeObserver(requestRender)
      const intersection = new IntersectionObserver(([entry]) => {
        nearby = entry.isIntersecting
        if (nearby) {
          if (!started) void start()
          requestRender()
        }
      }, { rootMargin: '600px 0px' })

      function resetStage() {
        delete section.dataset.curved
        goToProject.current = null
        buttons.forEach((button) => {
          button.removeAttribute('tabindex')
          button.removeAttribute('style')
          delete button.dataset.visible
        })
      }

      async function start() {
        started = true
        try {
          const [{ createHomeWorkScene }, images] = await Promise.all([
            import('./homeWorkScene'),
            Promise.all(projects.map(async ({ img }) => {
              const image = new Image()
              const replacement = imageReplacement(img, imageSettings)
              image.src = replacement ?? img
              try {
                await image.decode()
              } catch (error) {
                if (!replacement) throw error
                image.src = img
                await image.decode()
              }
              return image
            })),
          ])
          if (cancelled) return

          scene = createHomeWorkScene(canvas, images)
          if (!scene) return
          section.dataset.curved = 'true'
          render()
          goToProject.current = (index) => {
            const next = clampIndex(index)
            const top = window.scrollY + section.getBoundingClientRect().top
              + (HOLD + next * SCROLL_PER_PROJECT) * stage.clientHeight
            if (window.__bbLenis) window.__bbLenis.scrollTo(top, { immediate: true })
            else window.scrollTo({ top, behavior: 'instant' })
            cancelAnimationFrame(frame)
            render()
            buttons[next].focus({ preventScroll: true })
          }
          resize.observe(stage)
        } catch {
          resetStage()
          scene?.dispose()
          scene = null
        }
      }

      function onContextLost(event) {
        event.preventDefault()
        resetStage()
        scene?.dispose()
        scene = null
      }

      intersection.observe(stage)
      window.addEventListener('scroll', requestRender, { passive: true })
      canvas.addEventListener('webglcontextlost', onContextLost)
      stop = () => {
        cancelled = true
        cancelAnimationFrame(frame)
        intersection.disconnect()
        resize.disconnect()
        window.removeEventListener('scroll', requestRender)
        canvas.removeEventListener('webglcontextlost', onContextLost)
        resetStage()
        scene?.dispose()
        scene = null
      }
    }

    configure()
    motion.addEventListener('change', configure)
    return () => {
      motion.removeEventListener('change', configure)
      stop()
    }
  }, [imageSettings])

  function handleProjectKey(event, index) {
    if (!goToProject.current) return
    const targets = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: lastProject }
    if (!Object.hasOwn(targets, event.key)) return
    event.preventDefault()
    goToProject.current(targets[event.key])
  }

  return (
    <section
      id="our-work"
      ref={sectionRef}
      className="bb-work-showcase dark-menu"
      aria-labelledby="our-work-title"
      style={{ '--work-runway': runway }}
    >
      <div ref={stageRef} className="bb-work-showcase__stage">
        <canvas ref={canvasRef} className="bb-work-showcase__canvas" aria-hidden="true" />

        <header className="bb-work-showcase__header">
          <h2 id="our-work-title"><SiteText field="home.work.heading" /></h2>
          <SiteLink field="home.work.url" to="/work"><SiteText field="home.work.linkLabel" /></SiteLink>
        </header>

        <p className="bb-work-showcase__intro">
          Obsessed with craft. Driven by results.<br />
          Bold vibes, smart moves, and results that actually matter. We turn ideas into experiences that grab
          attention, convert, and leave a mark.
        </p>

        <div className="bb-work-showcase__projects">
          {projects.map((work, index) => (
            <article key={work.id}>
              <button
                ref={(button) => { buttonsRef.current[index] = button }}
                type="button"
                className="bb-work-showcase__project"
                aria-label={`Open ${siteValue(content, projectContentKey(work) + '.title')}`}
                onClick={() => setActiveCaseStudy(work)}
                onKeyDown={(event) => handleProjectKey(event, index)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch') setHoverIndex(index)
                }}
                onPointerLeave={() => setHoverIndex(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) setFocusIndex(index)
                }}
                onBlur={() => setFocusIndex(null)}
              >
                <SiteImage
                  src={work.img}
                  srcSet={work.srcset}
                  sizes="(max-width: 700px) 90vw, 45vw"
                  loading="lazy"
                  decoding="async"
                  alt=""
                />
                <span className="bb-work-showcase__arrow" aria-hidden="true">↗</span>
              </button>
              <div className="bb-work-showcase__details">
                {siteValue(content, projectContentKey(work) + ".url") ? (
                  <a className="bb-work-showcase__title" href={siteValue(content, projectContentKey(work) + ".url")} target="_blank" rel="noreferrer"><SiteText field={projectContentKey(work) + ".title"} /></a>
                ) : (
                  <span className="bb-work-showcase__title"><SiteText field={projectContentKey(work) + ".title"} /></span>
                )}
                <p><SiteText field={projectContentKey(work) + ".subtitle"} /></p>
                <div className="bb-work-showcase__tags">
                  {work.categories.map((category) => {
                    const filter = category === 'Website & Digital' ? 'Website' : category
                    if (!WORK_CATEGORIES.includes(filter)) return <span key={category}>{category}</span>
                    return <Link key={category} to={`/work?service=${encodeURIComponent(filter)}`}>{category}</Link>
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="bb-work-showcase__caption" aria-hidden="true">
          <p><SiteText field={projectContentKey(preview) + ".title"} /> <span>/ <SiteText field={projectContentKey(preview) + ".subtitle"} /></span></p>
          <p>{hoverIndex !== null || focusIndex !== null ? 'Open project' : `${activeIndex + 1} of ${projects.length}`}</p>
        </div>
      </div>
    </section>
  )
}
