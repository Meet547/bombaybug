import { useEffect, useId, useState } from 'react'
import { FolderOpen, Plus, Upload, X } from 'lucide-react'
import { WORK_CATEGORIES, WORK_INDUSTRIES, WORK_PROJECTS } from '../bombay-bug-react/src/data/workData'
import { MAX_PROJECT_GALLERY, PROJECT_LIMITS, projectProblem } from '../bombay-bug-react/src/studio/projects'
import { api, dateLabel, jsonBody } from './api'
import Dialog from './Dialog'
import { EmptyState } from './Overview'
import { uploadMime, usePreview, validateProjectImage } from './uploads'

const accept = 'image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm'
const blank = { title: '', desc: '', details: '', industry: '', categories: [], externalHref: '', cover: null, gallery: [] }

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
    api('/api/studio/content/' + encodeURIComponent('work.hiddenSampleIds'), jsonBody('PUT', { value: JSON.stringify(next) }))
      .then(() => onPublish?.('Sample project removed.'))
      .catch(err => setError(err.message))
  }

  function toggleSamples() {
    const next = !hideSamples
    setHideSamples(next)
    api('/api/studio/content/' + encodeURIComponent('work.hideSampleProjects'), jsonBody('PUT', { value: String(next) }))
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
    {!hideSamples && WORK_PROJECTS.filter(p => !hiddenIds.includes(p.id)).length > 0 && (
      <div style={{ marginTop: 32 }}>
        <h3 style={{ marginBottom: 12 }}>Existing Sample Projects</h3>
        <div className="content-list">
          {WORK_PROJECTS.filter(p => !hiddenIds.includes(p.id)).map(sample => (
            <article key={sample.id} className="panel project-row">
              <img src={sample.img} alt="" loading="lazy" />
              <div>
                <span className="content-caption">{sample.industry} · Built-in sample</span>
                <h2>{sample.title}</h2>
                <p className="content-caption">{sample.desc}</p>
              </div>
              <button className="button danger" type="button" onClick={() => removeSample(sample.id)}>Delete</button>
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
  const existing = Boolean(project.revision)
  const [draft, setDraft] = useState(() => existing
    ? { ...project, cover: { src: project.img, alt: project.coverAlt }, gallery: project.gallery.map(image => ({ ...image, key: crypto.randomUUID() })) }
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
        form.append('project', JSON.stringify({
          revision, cover, gallery, title: draft.title, desc: draft.desc, details: draft.details,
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

  return <Dialog title={existing ? 'Edit project' : 'Add project'} onClose={onClose} busy={locked}>
    <form className="project-form" onSubmit={event => { event.preventDefault(); void save() }}>
      <div className="field-label"><label htmlFor={id + '-title'}>Project name</label>
        <input id={id + '-title'} required maxLength={PROJECT_LIMITS.title} value={draft.title} onChange={event => update('title', event.target.value)} disabled={locked} />
      </div>
      <div className="field-label"><label htmlFor={id + '-desc'}>Work card description</label>
        <textarea id={id + '-desc'} required rows={2} maxLength={PROJECT_LIMITS.desc} value={draft.desc} onChange={event => update('desc', event.target.value)} disabled={locked} />
      </div>
      <div className="field-label"><label htmlFor={id + '-details'}>Full case study (optional)</label>
        <textarea id={id + '-details'} rows={4} maxLength={PROJECT_LIMITS.details} value={draft.details} onChange={event => update('details', event.target.value)} disabled={locked} />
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
