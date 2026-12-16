import { useEffect, useId, useState } from 'react'
import { FolderOpen, Plus, Upload, X } from 'lucide-react'
import { WORK_CATEGORIES, WORK_INDUSTRIES, WORK_PROJECTS } from '../bombay-bug-react/src/data/workData'
import { MAX_PROJECT_GALLERY, MAX_PROJECT_OUTCOMES, MAX_PROJECT_PROCESS, PROJECT_LIMITS, projectProblem, projectSlug, withProjectTemplate } from '../bombay-bug-react/src/studio/projects'
import { api, dateLabel, jsonBody } from './api'
import Dialog from './Dialog'
import { EmptyState } from './Overview'
import { uploadMime, usePreview, validateProjectImage } from './uploads'

const accept = 'image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm'
const blank = {
  title: '', headline: '', desc: '', details: '', ask: '',
  processSteps: [{ title: '' }, { title: '' }, { title: '' }, { title: '' }],
  outcomes: [],
  results: '', testimonialQuote: '', testimonialAuthor: '', testimonialRole: '',
  industry: '', categories: [], externalHref: '', cover: null, gallery: [],
}

export default function Projects({ onPublish }) {
  const [projects, setProjects] = useState(null)
  const [error, setError] = useState('')
  const [editor, setEditor] = useState(null)
  const [reload, setReload] = useState(0)
  const [hideSamples, setHideSamples] = useState(false)
  const [hiddenIds, setHiddenIds] = useState([])

  useEffect(() => {
    api('/api/site/settings').then(data => {
      setHideSamples(data?.content?.['work.hideSampleProjects'] === 'true')
      try { setHiddenIds(JSON.parse(data?.content?.['work.hiddenSampleIds'] || '[]')) } catch { setHiddenIds([]) }
    }).catch(() => {})
  }, [])

  function removeSample(sampleId) {
    const next = Array.from(new Set([...hiddenIds, sampleId]))
    setHiddenIds(next)
    api('/api/studio/content', jsonBody('PUT', { key: 'work.hiddenSampleIds', value: JSON.stringify(next) }))
      .then(() => onPublish?.('Sample project removed.'))
      .catch(err => setError(err.message))
  }

  function toggleSamples() {
    const next = !hideSamples
    setHideSamples(next)
    api('/api/studio/content', jsonBody('PUT', { key: 'work.hideSampleProjects', value: String(next) }))
      .then(() => onPublish?.(next ? 'Sample projects hidden.' : 'Sample projects shown.'))
      .catch(err => setError(err.message))
  }

  useEffect(() => {
    let active = true
    setError('')
    api('/api/studio/projects').then(data => {
      if (active) setProjects(data.projects)
    }).catch(err => {
      if (active) setError(err.message)
    })
    return () => { active = false }
  }, [reload])

  function save(project) {
    setProjects(previous => {
      const found = previous.some(item => item.id === project.id)
      return found ? previous.map(item => item.id === project.id ? project : item) : [project, ...previous]
    })
    setEditor(null)
    onPublish(project.published ? 'Project published on Work.' : 'Project unpublished.')
  }

  const overriddenSlugs = new Set((projects || []).map(p => projectSlug(p)))
  const visibleSamples = !hideSamples
    ? WORK_PROJECTS.filter(p => !hiddenIds.includes(p.id) && !overriddenSlugs.has(projectSlug(p)))
    : []

  function editSample(sample) {
    const templated = withProjectTemplate(sample)
    setEditor({
      ...templated,
      id: crypto.randomUUID(),
      slug: projectSlug(sample),
      coverAlt: sample.title || '',
      revision: 0,
      published: false,
      isSampleTemplate: true,
    })
  }

  return <>
    <div className="page-heading">
      <div><h1>Projects</h1><p>Publish and manage projects on the Work page.</p></div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="button" onClick={toggleSamples} type="button">
          {hideSamples ? 'Show sample projects' : 'Hide sample projects'}
        </button>
        <button className="button primary" onClick={() => setEditor({ id: crypto.randomUUID() })} disabled={!projects}><Plus size={17} /> Add project</button>
      </div>
    </div>
    {error && <div className="panel load-error"><p className="error-message" role="alert">{error}</p><button className="button secondary" onClick={() => setReload(value => value + 1)}>Try again</button></div>}
    {!projects && !error && <p className="loading" role="status">Loading projects…</p>}
    {projects?.length === 0 && <div className="panel"><EmptyState icon={FolderOpen} title="No projects added in Studio" description="Use Add project to publish your first case study." /></div>}
    <div className="content-list">{projects?.map(project => (
      <article key={project.id} className="panel project-row">
        <img src={project.img} alt="" loading="lazy" />
        <div>
          <span className="content-caption">{project.industry} · {project.published ? 'Published' : 'Unpublished'}</span>
          <h2>{project.title}</h2>
          <time className="content-caption" dateTime={new Date(project.publishedAt).toISOString()}>{dateLabel(project.publishedAt, { year: 'numeric', hour: 'numeric', minute: '2-digit' })}</time>
        </div>
        <button className="button secondary" aria-label={`Edit ${project.title}`} onClick={() => setEditor(project)}>Edit</button>
      </article>
    ))}</div>
    {visibleSamples.length > 0 && (
      <div style={{ marginTop: 32 }}>
        <h3 style={{ marginBottom: 12 }}>Existing Sample Projects</h3>
        <div className="content-list">
          {visibleSamples.map(sample => (
            <article key={sample.id} className="panel project-row">
              <img src={sample.img} alt="" loading="lazy" />
              <div>
                <span className="content-caption">{sample.industry} · Built-in sample</span>
                <h2>{sample.title}</h2>
                <p className="content-caption">{sample.desc}</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="button secondary" type="button" onClick={() => editSample(sample)}>Edit</button>
                <button className="button danger" type="button" onClick={() => removeSample(sample.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    )}
    {editor && <ProjectEditor key={editor.id} project={editor} onSave={save} onClose={() => setEditor(null)} />}
  </>
}

function Photo({ image, label, onAlt, onRemove, disabled }) {
  const preview = usePreview(image.file)
  const id = useId()
  return <div className="project-photo">
    {(preview || image.src) && <img src={preview || image.src} alt="" />}
    <div className="field-label"><label htmlFor={id}>{label} alt text</label>
      <input id={id} value={image.alt} maxLength={PROJECT_LIMITS.alt} onChange={event => onAlt(event.target.value)} disabled={disabled} placeholder="Describe the image (optional)" />
    </div>
    {onRemove && <button type="button" className="icon-button" aria-label={`Remove ${label.toLowerCase()}`} onClick={onRemove} disabled={disabled}><X size={16} /></button>}
  </div>
}

function ProjectEditor({ project, onSave, onClose }) {
  const existing = Boolean(project.revision) || Boolean(project.isSampleTemplate)
  const [draft, setDraft] = useState(() => existing
    ? {
        ...blank,
        ...project,
        slug: project.slug || '',
        headline: project.headline || '',
        ask: project.ask || project.details || '',
        processSteps: Array.isArray(project.processSteps) && project.processSteps.length ? project.processSteps : blank.processSteps,
        outcomes: Array.isArray(project.outcomes)
          ? project.outcomes.map(item => ({
              title: item.title || '',
              deliverablesText: Array.isArray(item.deliverables) ? item.deliverables.join(', ') : '',
              image: item.image ? { ...item.image, key: crypto.randomUUID() } : null,
              key: crypto.randomUUID(),
            }))
          : [],
        results: project.results || '',
        testimonialQuote: project.testimonialQuote || '',
        testimonialAuthor: project.testimonialAuthor || '',
        testimonialRole: project.testimonialRole || '',
        cover: { src: project.img, alt: project.coverAlt || '' },
        gallery: (project.gallery || []).map(image => ({ ...image, key: crypto.randomUUID() })),
      }
    : blank)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [checking, setChecking] = useState(false)
  const id = useId()
  const locked = busy || checking
  const endpoint = '/api/studio/projects/' + project.id
  const update = (key, value) => setDraft(previous => ({ ...previous, [key]: value }))

  async function choose(event, cover) {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length) return
    setError('')
    if (!cover && draft.gallery.length + files.length > MAX_PROJECT_GALLERY) {
      setError(`Add up to ${MAX_PROJECT_GALLERY} gallery images.`)
      return
    }
    setChecking(true)
    try {
      await Promise.all(files.map(validateProjectImage))
      const photos = files.map(file => ({ file, alt: '', key: crypto.randomUUID() }))
      setDraft(previous => cover
        ? { ...previous, cover: photos[0] }
        : { ...previous, gallery: [...previous.gallery, ...photos] })
    } catch (err) {
      setError(err.message)
    } finally {
      setChecking(false)
    }
  }

  async function save(unpublish = false) {
    const problem = unpublish ? '' : projectProblem(draft)
    setError(problem)
    if (problem) return
    setBusy(true)
    try {
      let request
      const revision = project.revision ?? 0
      if (unpublish) request = jsonBody('PATCH', { revision, published: false })
      else {
        const form = new FormData()
        function attach(image, field) {
          if (image.file) form.append(field, new Blob([image.file], { type: uploadMime(image.file) }), image.file.name)
          return { src: image.src, alt: image.alt }
        }
        const cover = attach(draft.cover, 'cover')
        const gallery = draft.gallery.map((image, index) => attach(image, `gallery-${index}`))
        const processSteps = (draft.processSteps || []).map(step => ({ title: String(step?.title || '').trim() })).filter(step => step.title)
        const outcomes = (draft.outcomes || []).map((item, index) => ({
          title: String(item?.title || '').trim(),
          deliverables: String(item?.deliverablesText || '').split(',').map(v => v.trim()).filter(Boolean),
          image: item?.image ? attach(item.image, `outcome-${index}`) : null,
        })).filter(item => item.title || item.image || item.deliverables.length)
        form.append('project', JSON.stringify({
          revision, cover, gallery, slug: draft.slug || '', title: draft.title, headline: draft.headline, desc: draft.desc,
          details: draft.ask || draft.details, ask: draft.ask, processSteps, outcomes,
          results: draft.results, testimonialQuote: draft.testimonialQuote,
          testimonialAuthor: draft.testimonialAuthor, testimonialRole: draft.testimonialRole,
          industry: draft.industry, categories: draft.categories, externalHref: draft.externalHref,
        }))
        request = { method: 'PUT', body: form }
      }
      const response = await api(endpoint, request)
      onSave(response.project)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function toggleCategory(category) {
    setDraft(previous => ({
      ...previous, categories: previous.categories.includes(category)
        ? previous.categories.filter(value => value !== category)
        : [...previous.categories, category],
    }))
  }

  function changeGallery(key, alt) {
    setDraft(previous => ({
      ...previous,
      gallery: alt === undefined
        ? previous.gallery.filter(image => image.key !== key)
        : previous.gallery.map(image => image.key === key ? { ...image, alt } : image),
    }))
  }

  function changeProcessStep(index, title) {
    setDraft(previous => ({
      ...previous,
      processSteps: previous.processSteps.map((step, i) => i === index ? { ...step, title } : step),
    }))
  }

  function addOutcome() {
    if (draft.outcomes.length >= MAX_PROJECT_OUTCOMES) return
    setDraft(previous => ({
      ...previous,
      outcomes: [...previous.outcomes, { key: crypto.randomUUID(), title: '', deliverablesText: '', image: null }],
    }))
  }

  function updateOutcome(key, patch) {
    setDraft(previous => ({
      ...previous,
      outcomes: previous.outcomes.map(item => item.key === key ? { ...item, ...patch } : item),
    }))
  }

  async function chooseOutcomeImage(event, key) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setChecking(true)
    try {
      await validateProjectImage(file)
      updateOutcome(key, { image: { file, alt: '', key: crypto.randomUUID() } })
    } catch (err) {
      setError(err.message)
    } finally {
      setChecking(false)
    }
  }

  return <Dialog title={existing ? 'Edit project' : 'Add project'} onClose={onClose} busy={locked}>
    <form className="project-form" onSubmit={event => { event.preventDefault(); void save() }}>
      <div className="field-label"><label htmlFor={id + '-title'}>Project name</label>
        <input id={id + '-title'} required maxLength={PROJECT_LIMITS.title} value={draft.title} onChange={event => update('title', event.target.value)} disabled={locked} />
      </div>
      <div className="field-label"><label htmlFor={id + '-headline'}>Case study hero headline (use | to split italic accent)</label>
        <input id={id + '-headline'} maxLength={PROJECT_LIMITS.headline} placeholder="e.g. brewing | steady energy" value={draft.headline} onChange={event => update('headline', event.target.value)} disabled={locked} />
      </div>
      <div className="field-label"><label htmlFor={id + '-desc'}>Subtitle / Work card description</label>
        <textarea id={id + '-desc'} required rows={2} maxLength={PROJECT_LIMITS.desc} value={draft.desc} onChange={event => update('desc', event.target.value)} disabled={locked} />
      </div>
      <div className="field-label"><label htmlFor={id + '-ask'}>The Ask (optional)</label>
        <textarea id={id + '-ask'} rows={3} maxLength={PROJECT_LIMITS.ask} placeholder="Describe the client challenge and brief…" value={draft.ask} onChange={event => update('ask', event.target.value)} disabled={locked} />
      </div>
      <div className="field-label"><label htmlFor={id + '-industry'}>Industry (choose or type custom)</label>
        <input
          id={id + '-industry'}
          list={id + '-industry-list'}
          required
          maxLength={60}
          placeholder="e.g. Healthcare, SaaS, Food & Beverage"
          value={draft.industry}
          disabled={locked}
          onChange={event => update('industry', event.target.value)}
        />
        <datalist id={id + '-industry-list'}>
          {WORK_INDUSTRIES.map(value => <option key={value} value={value} />)}
        </datalist>
      </div>
      <fieldset className="project-services" disabled={locked}><legend>Services / Categories</legend>
        {WORK_CATEGORIES.map(category => <label key={category}>
          <input type="checkbox" checked={draft.categories.includes(category)} onChange={() => toggleCategory(category)} /> {category}
        </label>)}
        {draft.categories.filter(c => !WORK_CATEGORIES.includes(c)).map(custom => (
          <label key={custom}>
            <input type="checkbox" checked onChange={() => toggleCategory(custom)} /> {custom}
          </label>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 8, gridColumn: '1 / -1' }}>
          <input
            type="text"
            placeholder="Add custom category..."
            maxLength={60}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                const val = event.currentTarget.value.trim()
                if (val && !draft.categories.includes(val)) toggleCategory(val)
                event.currentTarget.value = ''
              }
            }}
            id={id + '-custom-cat'}
          />
          <button
            type="button"
            className="button secondary"
            onClick={() => {
              const input = document.getElementById(id + '-custom-cat')
              const val = input?.value.trim()
              if (val && !draft.categories.includes(val)) toggleCategory(val)
              if (input) input.value = ''
            }}
          >Add</button>
        </div>
      </fieldset>
      <div className="field-label"><label htmlFor={id + '-link'}>Live project URL (optional)</label>
        <input id={id + '-link'} type="url" maxLength={PROJECT_LIMITS.externalHref} value={draft.externalHref} onChange={event => update('externalHref', event.target.value)} placeholder="https://" disabled={locked} />
      </div>

      <fieldset className="project-assets" disabled={locked}>
        <legend>Images</legend>
        <label className="upload-control"><Upload size={18} /><span><strong>{draft.cover ? 'Replace cover image' : 'Choose cover image'}</strong><small>PNG, JPEG, WebP, GIF or AVIF · Up to 8 MB each</small></span>
          <input type="file" aria-label="Cover image" accept={accept} onChange={event => choose(event, true)} />
        </label>
        {draft.cover && <Photo image={draft.cover} label="Cover image" disabled={locked} onAlt={alt => update('cover', { ...draft.cover, alt })} />}
        <label className="upload-control"><Upload size={18} /><span><strong>Add gallery images</strong><small>{draft.gallery.length} of {MAX_PROJECT_GALLERY} selected</small></span>
          <input type="file" aria-label="Gallery images" accept={accept} multiple disabled={draft.gallery.length >= MAX_PROJECT_GALLERY} onChange={event => choose(event, false)} />
        </label>
        {draft.gallery.map((image, index) => <Photo key={image.key} image={image} label={`Gallery image ${index + 1}`} disabled={locked}
          onAlt={alt => changeGallery(image.key, alt)} onRemove={() => changeGallery(image.key)} />)}
      </fieldset>

      <fieldset className="project-assets" disabled={locked}>
        <legend>Creative process steps (optional)</legend>
        {draft.processSteps.map((step, index) => (
          <div className="field-label" key={index}>
            <label htmlFor={`${id}-step-${index}`}>Step {String(index + 1).padStart(2, '0')}</label>
            <input id={`${id}-step-${index}`} maxLength={120} placeholder="e.g. research & naming" value={step.title} onChange={event => changeProcessStep(index, event.target.value)} disabled={locked} />
          </div>
        ))}
        {draft.processSteps.length < MAX_PROJECT_PROCESS && (
          <button type="button" className="button secondary" onClick={() => setDraft(prev => ({ ...prev, processSteps: [...prev.processSteps, { title: '' }] }))}>
            <Plus size={15} /> Add process step
          </button>
        )}
      </fieldset>

      <fieldset className="project-assets" disabled={locked}>
        <legend>Project outcomes (optional, up to {MAX_PROJECT_OUTCOMES} slides)</legend>
        {draft.outcomes.map((item, index) => (
          <div key={item.key} style={{ border: '1px solid rgba(0,0,0,0.1)', borderRadius: 8, padding: 12, display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Outcome {String(index + 1).padStart(2, '0')}</strong>
              <button type="button" className="icon-button" aria-label={`Remove outcome ${index + 1}`} onClick={() => setDraft(prev => ({ ...prev, outcomes: prev.outcomes.filter(o => o.key !== item.key) }))}><X size={16} /></button>
            </div>
            <div className="field-label"><label>Category title</label>
              <input maxLength={120} placeholder="e.g. visual identity" value={item.title} onChange={event => updateOutcome(item.key, { title: event.target.value })} />
            </div>
            <div className="field-label"><label>Deliverables (comma-separated)</label>
              <input placeholder="e.g. Logo system, Brand colours, Typography" value={item.deliverablesText} onChange={event => updateOutcome(item.key, { deliverablesText: event.target.value })} />
            </div>
            <label className="upload-control"><Upload size={16} /><span><strong>{item.image ? 'Replace outcome image' : 'Choose outcome image'}</strong></span>
              <input type="file" accept={accept} onChange={event => chooseOutcomeImage(event, item.key)} />
            </label>
            {item.image && <Photo image={item.image} label={`Outcome ${index + 1} image`} disabled={locked} onAlt={alt => updateOutcome(item.key, { image: { ...item.image, alt } })} />}
          </div>
        ))}
        {draft.outcomes.length < MAX_PROJECT_OUTCOMES && (
          <button type="button" className="button secondary" onClick={addOutcome}><Plus size={15} /> Add outcome slide</button>
        )}
      </fieldset>

      <div className="field-label"><label htmlFor={id + '-results'}>The Results (optional)</label>
        <textarea id={id + '-results'} rows={3} maxLength={PROJECT_LIMITS.results} placeholder="Summarize the impact and launch outcome…" value={draft.results} onChange={event => update('results', event.target.value)} disabled={locked} />
      </div>

      <fieldset className="project-assets" disabled={locked}>
        <legend>Client feedback (optional)</legend>
        <div className="field-label"><label htmlFor={id + '-quote'}>Testimonial quote</label>
          <textarea id={id + '-quote'} rows={3} maxLength={PROJECT_LIMITS.testimonialQuote} value={draft.testimonialQuote} onChange={event => update('testimonialQuote', event.target.value)} />
        </div>
        <div className="field-label"><label htmlFor={id + '-author'}>Client name</label>
          <input id={id + '-author'} maxLength={PROJECT_LIMITS.testimonialAuthor} placeholder="e.g. Melisa Nivayuolo," value={draft.testimonialAuthor} onChange={event => update('testimonialAuthor', event.target.value)} />
        </div>
        <div className="field-label"><label htmlFor={id + '-role'}>Client role & company</label>
          <input id={id + '-role'} maxLength={PROJECT_LIMITS.testimonialRole} placeholder="e.g. Co-founder, Cebado" value={draft.testimonialRole} onChange={event => update('testimonialRole', event.target.value)} />
        </div>
      </fieldset>

      {checking && <p className="loading" role="status">Checking images…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="dialog-actions">
        {project.published && <button type="button" className="button restore" disabled={locked} onClick={() => save(true)}>Unpublish</button>}
        <button type="button" className="button secondary" onClick={onClose} disabled={locked}>Cancel</button>
        <button className="button primary" disabled={locked}>{busy ? 'Saving…' : 'Publish project'}</button>
      </div>
    </form>
  </Dialog>
}
