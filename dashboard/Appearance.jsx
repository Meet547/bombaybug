import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Image, RotateCcw, Search, Type, Upload } from 'lucide-react'
import { MEDIA_CATALOG } from '../bombay-bug-react/src/studio/catalog'
import { FONT_OPTIONS, FONT_ROLES, fontFace, fontFamily, fontValue } from '../bombay-bug-react/src/studio/fonts'
import Dialog from './Dialog'
import { EmptyState } from './Overview'
import { api, jsonBody } from './api'
import { isSupportedImage, uploadMime, usePreview } from './uploads'

const groups = ['All locations', ...new Set(MEDIA_CATALOG.flatMap(item => item.groups))].sort((a, b) => a.localeCompare(b))
const defaultSample = 'Ideas that move culture.'
const initialImages = 24
const imagePages = { Home: '/', About: '/about', Work: '/work', Services: '/branding', Branding: '/branding', Tech: '/tech', Automation: '/automation', Marketing: '/marketing', Contact: '/contact-us', 'Privacy & legal': '/privacy-terms', Shared: '/' }

function Thumbnail({ src, alt = '', className = '' }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [src])
  return broken || !src
    ? <div className={`thumbnail failed-thumbnail ${className}`}><Image size={25} /><span>Preview unavailable</span></div>
    : <img className={`thumbnail ${className}`} src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} />
}

export function ImageLibrary({ images, onEdit }) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('All locations')
  const [limit, setLimit] = useState(initialImages)
  const list = MEDIA_CATALOG.filter(item => (group === 'All locations' || item.groups.includes(group)) &&
    `${item.name} ${item.groups.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <div className="page-heading"><div><h1>Images</h1><p>Find an image, preview a replacement, and publish it to the site.</p></div></div>
    <div className="filter-bar">
      <label className="search"><Search size={17} /><span className="sr-only">Search images</span><input placeholder="Search images…" value={query} onChange={event => { setQuery(event.target.value); setLimit(initialImages) }} /></label>
      <label><span className="sr-only">Filter by location</span><select value={group} onChange={event => { setGroup(event.target.value); setLimit(initialImages) }}>{groups.map(value => <option key={value}>{value}</option>)}</select></label>
      <span className="result-count">{list.length} {list.length === 1 ? 'image' : 'images'}</span>
    </div>
    {!list.length && <div className="panel"><EmptyState icon={Search} title="No matching images" description="Try a different search or location." /></div>}
    <div className="media-grid">{list.slice(0, limit).map(item => (
      <article className="panel media-card" key={item.key}>
        <Thumbnail src={images[item.key] || item.src} />
        <div className="media-info"><span>{item.groups.join(' · ')}{images[item.key] && <small>Published</small>}</span><h2>{item.name}</h2><button className="button secondary" onClick={() => onEdit({ ...item, location: group })} aria-label={`Replace ${item.name}`}>Replace image</button></div>
      </article>
    ))}</div>
    {list.length > limit && <div className="load-more"><button className="button secondary" onClick={() => setLimit(limit + initialImages)}>Show more images</button></div>}
  </>
}

export function Fonts({ fonts, onEdit }) {
  const [query, setQuery] = useState('')
  const [sample, setSample] = useState(defaultSample)
  const [showAll, setShowAll] = useState(false)
  const list = (!showAll && !query.trim() ? FONT_ROLES.slice(0, 6) : FONT_ROLES)
    .filter(role => role.slice(1).join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <style>{Object.entries(fonts).map(([id, setting]) => fontFace(id, setting)).join('')}</style>
    <div className="page-heading"><div><h1>Fonts</h1><p>Change a font across every place the site uses its typography variable.</p></div></div>
    <div className="filter-bar">
      <label className="search"><Search size={17} /><span className="sr-only">Search fonts</span><input placeholder="Search fonts…" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label className="search sample-input"><Type size={18} /><span className="sr-only">Font preview text</span><input placeholder="Type preview text" maxLength={90} value={sample} onChange={event => setSample(event.target.value)} /></label>
      <label className="check-control"><input type="checkbox" checked={showAll} onChange={event => setShowAll(event.target.checked)} /> Show all {FONT_ROLES.length} slots</label>
    </div>
    {!list.length && <div className="panel"><EmptyState icon={Search} title="No matching fonts" /></div>}
    <div className="font-grid">{list.map(([id, original, description]) => {
      const setting = fonts[id]
      return <article className="panel font-card" key={id}>
        <span className="font-caption">{original}{setting && <small>Published</small>}</span>
        <div className="font-sample" style={{ fontFamily: fontFamily(id, setting) || fontValue(original) }}>{sample || defaultSample}</div>
        <div className="font-info"><div><h2>{setting?.family || (setting?.url ? 'Custom WOFF2' : original)}</h2><p>{description}</p></div><button className="button secondary" onClick={() => onEdit([id, original, description])} aria-label={`Change ${original}`}>Change</button></div>
      </article>
    })}</div>
  </>
}

export function AppearanceEditor({ editor, settings, onSave, onClose }) {
  const image = editor.type === 'image'
  const key = image ? editor.item.key : editor.item[0]
  const title = image ? editor.item.name : editor.item[1]
  const publicPage = image && (imagePages[editor.item.location] ?? imagePages[editor.item.group])
  const saved = settings[image ? 'images' : 'fonts'][key]
  const [file, setFile] = useState(null)
  const [family, setFamily] = useState(saved?.family || (!image ? title : ''))
  const [mode, setMode] = useState(saved?.url ? 'upload' : 'family')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [validated, setValidated] = useState(false)
  const selection = useRef(0)
  const preview = usePreview(file)
  const endpoint = `/api/studio/${editor.type}?key=${encodeURIComponent(key)}`
  const isUpload = image || mode === 'upload'

  async function changeFile(event) {
    const next = event.target.files[0]
    const attempt = ++selection.current
    setError('')
    setFile(null)
    setValidated(false)
    if (!next) return
    const mime = uploadMime(next)
    if (image ? !isSupportedImage(mime) : mime !== 'font/woff2') {
      setError(image ? 'Choose a PNG, JPEG, WebP, GIF or AVIF image.' : 'Choose a WOFF2 font file.')
      return
    }
    if (next.size > 8 * 1024 * 1024) {
      setError('Choose a file under 8 MB.')
      return
    }
    setFile(next)
    const localUrl = URL.createObjectURL(next)
    try {
      const asset = image ? new window.Image() : new FontFace('Studio validation', `url("${localUrl}")`)
      if (image) { asset.src = localUrl; await asset.decode() }
      else await asset.load()
      if (selection.current === attempt) setValidated(true)
    } catch {
      if (selection.current === attempt) setError('This file could not be previewed. Choose another file.')
    } finally {
      URL.revokeObjectURL(localUrl)
    }
  }

  async function save(reset = false) {
    const restoring = reset || (!isUpload && family === title)
    setBusy(true)
    setError('')
    try {
      const options = restoring ? { method: 'DELETE' } : isUpload
        ? { method: 'PUT', headers: { 'Content-Type': uploadMime(file) }, body: file }
        : jsonBody('PUT', { family })
      const { value } = await api(endpoint, options)
      onSave(editor.type, key, value, restoring ? 'Original restored.' : image ? 'Image published.' : 'Font published.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const font = isUpload && preview && validated ? { url: preview } : mode === 'upload' ? saved : { family }
  return <Dialog title={image ? 'Replace image' : 'Change font'} onClose={onClose} busy={busy}>
    <p className="dialog-subtitle">{title}{image && ` · ${editor.item.groups.join(' · ')}`}{publicPage && <a className="content-page-link" href={publicPage} target="_blank" rel="noreferrer">View page <ArrowUpRight size={14} /></a>}</p>
    {image ? <div className="preview-pair"><div><label>Current</label><Thumbnail src={saved || editor.item.src} alt="Current image" /></div><div><label>Replacement</label><Thumbnail src={preview && validated ? preview : null} alt="Replacement preview" /></div></div> :
      <>
        <style>{fontFace('preview', font)}</style>
        <div className="font-sample large" style={{ fontFamily: fontFamily('preview', font) || fontValue(title) }}>{defaultSample}</div>
        <div className="mode-tabs" aria-label="Font source"><button type="button" aria-pressed={mode === 'family'} onClick={() => { setMode('family'); setError('') }}>Choose a font</button><button type="button" aria-pressed={mode === 'upload'} onClick={() => { setMode('upload'); setError('') }}>Upload WOFF2</button></div>
        {mode === 'family' && <label className="field-label">Font family<select value={family} onChange={event => setFamily(event.target.value)}>{[...new Set([title, ...FONT_OPTIONS])].map(option => <option key={option}>{option}</option>)}</select></label>}
      </>}
    {isUpload && <label className="upload-control"><Upload size={19} /><span><strong>{file?.name || (image ? 'Choose an image' : 'Choose a font file')}</strong><small>{image ? 'PNG, JPEG, WebP, GIF or AVIF' : 'WOFF2'} · Up to 8 MB</small></span><input type="file" accept={image ? 'image/png,image/jpeg,image/webp,image/gif,image/avif' : '.woff2,font/woff2'} onChange={changeFile} disabled={busy} /></label>}
    {error && <p className="error-message" role="alert">{error}</p>}
    <div className="dialog-actions">
      {saved && <button className="button restore" onClick={() => save(true)} disabled={busy}><RotateCcw size={16} /> Restore original</button>}
      <button className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
      <button className="button primary" onClick={() => save()} disabled={busy || (isUpload ? !file || !validated : family === (saved?.family || (!saved && title)))}><Check size={16} /> {busy ? 'Saving…' : 'Publish'}</button>
    </div>
  </Dialog>
}
