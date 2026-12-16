import { useId, useState } from 'react'
import { ArrowUpRight, Check, RotateCcw, Search } from 'lucide-react'
import { CONTENT_FIELDS, CONTENT_PAGES, contentError } from '../bombay-bug-react/src/studio/content'
import { api, jsonBody } from './api'
import Dialog from './Dialog'
import { EmptyState } from './Overview'

const pageSize = 24

export function ContentLibrary({ content, onEdit }) {
  const [page, setPage] = useState('all')
  const [type, setType] = useState('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const fields = CONTENT_FIELDS.filter(field => (page === 'all' || field.page === page) &&
    (type === 'all' || field.kind === type) &&
    [field.label, field.original, content[field.key], CONTENT_PAGES[field.page][0]].some(
      value => value?.toLowerCase().includes(query.trim().toLowerCase()),
    ))

  return <>
    <div className="page-heading"><div><h1>Text &amp; Links</h1><p>Edit copy and destinations by page. Publishing updates the public site.</p></div></div>
    <div className="filter-bar">
      <label className="search"><Search size={17} /><span className="sr-only">Search content</span><input placeholder="Search content…" value={query} onChange={event => { setQuery(event.target.value); setLimit(pageSize) }} /></label>
      <label><span className="sr-only">Filter by page</span><select value={page} onChange={event => { setPage(event.target.value); setLimit(pageSize) }}>
        <option value="all">All pages</option>
        {Object.entries(CONTENT_PAGES).map(([key, [label]]) => <option value={key} key={key}>{label}</option>)}
      </select></label>
      <label><span className="sr-only">Filter by type</span><select value={type} onChange={event => { setType(event.target.value); setLimit(pageSize) }}>
        <option value="all">Text &amp; links</option><option value="text">Text</option><option value="link">Links</option>
      </select></label>
      <span className="result-count">{fields.length} {fields.length === 1 ? 'field' : 'fields'}</span>
    </div>
    {!fields.length && <div className="panel"><EmptyState icon={Search} title="No matching fields" description="Try a different search or page." /></div>}
    <div className="content-list">
      {fields.slice(0, limit).map(field => <article key={field.key} className="panel content-item">
        <div><span className="content-caption">{CONTENT_PAGES[field.page][0]} · {field.kind === 'link' ? 'Link' : 'Text'}{content[field.key] != null && <small>Published</small>}</span>
          <h2>{field.label}</h2>
          <p>{content[field.key] ?? (field.original || 'No destination set')}</p>
        </div>
        <button className="button secondary" aria-label={`Edit ${field.label}`} onClick={() => onEdit(field)}>Edit</button>
      </article>)}
    </div>
    {fields.length > limit && <div className="load-more"><button className="button secondary" onClick={() => setLimit(limit + pageSize)}>Show more fields</button></div>}
  </>
}

export function ContentEditor({ field, saved, onSave, onClose }) {
  const inputId = useId()
  const current = saved ?? field.original
  const [value, setValue] = useState(current)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [page, path] = CONTENT_PAGES[field.page]
  const link = field.kind === 'link'

  async function save(restore = false) {
    const next = value.trim()
    const validation = restore ? '' : contentError(field, next)
    if (validation) { setError(validation); return }
    setError('')
    setBusy(true)
    try {
      const options = restore ? { method: 'DELETE' } : jsonBody('PUT', { value: next })
      const response = await api(`/api/studio/content?key=${encodeURIComponent(field.key)}`, options)
      onSave('content', field.key, response.value, restore ? 'Original restored.' : link ? 'Link published.' : 'Text published.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return <Dialog title={link ? 'Edit link' : 'Edit text'} onClose={onClose} busy={busy}>
    <p className="dialog-subtitle">{field.label} · {page} <a className="content-page-link" href={path} target="_blank" rel="noreferrer">View page <ArrowUpRight size={14} /></a></p>
    <form onSubmit={event => { event.preventDefault(); void save() }}>
      <div className="field-label">
        <label htmlFor={inputId}>{link ? 'Link destination' : 'Text'}</label>
        {field.multiline
          ? <textarea id={inputId} rows={5} maxLength={field.limit} value={value} onChange={event => setValue(event.target.value)} aria-describedby="content-field-help" disabled={busy} />
          : <input id={inputId} type="text" inputMode={link ? 'url' : 'text'} maxLength={field.limit} value={value} onChange={event => setValue(event.target.value)} aria-describedby="content-field-help" disabled={busy} />}
      </div>
      <p id="content-field-help" className="content-help">{link ? 'Use a page path such as /about, a full web address, or a mailto: or tel: link.' : `${value.length} / ${field.limit} characters`}</p>
      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="dialog-actions">
        {saved != null && <button type="button" className="button restore" onClick={() => save(true)} disabled={busy}><RotateCcw size={16} /> Restore original</button>}
        <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="button primary" disabled={busy || value.trim() === current}><Check size={16} /> {busy ? 'Saving…' : 'Publish'}</button>
      </div>
    </form>
  </Dialog>
}
