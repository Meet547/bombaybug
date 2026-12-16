import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Inbox as InboxIcon, Mail, MailOpen, Search } from 'lucide-react'
import { api, dateLabel, jsonBody, sender } from './api'
import Dialog from './Dialog'
import { EmptyState, MessageList } from './Overview'

export default function Inbox({ onOpen, revision }) {
  const [data, setData] = useState(null)
  const [offset, setOffset] = useState(0)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    setError('')
    const delay = setTimeout(() => {
      api(`/api/studio/inbox?offset=${offset}&q=${encodeURIComponent(query)}`).then(value => {
        if (live) setData(value)
      }).catch(err => {
        if (live) setError(err.message)
      })
    }, query ? 180 : 0)
    return () => { live = false; clearTimeout(delay) }
  }, [offset, revision, query])

  return <>
    <div className="page-heading"><div><h1>Inbox</h1><p>Read and reply to enquiries sent through the website contact form.</p></div></div>
    <div className="filter-bar"><label className="search"><Search size={17} /><span className="sr-only">Search enquiries</span><input placeholder="Search enquiries…" value={query} onChange={event => { setQuery(event.target.value); setOffset(0) }} /></label></div>
    <article className="panel">
      {error && <p className="error-message content-message" role="alert">{error}</p>}
      {!data && !error && <p className="content-message" role="status">Loading enquiries…</p>}
      {data?.entries.length > 0 && <MessageList entries={data.entries} onOpen={onOpen} />}
      {data?.entries.length === 0 && <EmptyState icon={query ? Search : InboxIcon} title={query ? 'No matching enquiries' : 'Your inbox is clear'} description={query ? 'Try searching for a name, company or keyword.' : 'New contact form messages will appear here.'} />}
      {(offset > 0 || data?.more) && <div className="pagination">
        <button className="button secondary" disabled={!offset} onClick={() => setOffset(offset - 20)}><ChevronLeft size={16} /> Previous</button>
        <button className="button secondary" disabled={!data?.more} onClick={() => setOffset(offset + 20)}>Next <ChevronRight size={16} /></button>
      </div>}
    </article>
  </>
}

export function MessageDialog({ entry, onClose, onReadChange }) {
  const [read, setRead] = useState(Boolean(entry.read))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const fields = entry.fields
  const deliveryNotes = {
    failed: 'Email forwarding failed. You can still reply from your email app.',
    disabled: 'Email forwarding is turned off. You can reply from your email app.',
    pending: 'Email forwarding status is pending.',
  }
  const contact = encodeURIComponent(fields.Email).replace('%40', '@')
  const details = ['Company', 'Location', 'Phone', 'Budget', 'Brief link', 'How did you hear about us', 'Sent from page']

  async function update(next) {
    setPending(true)
    setError('')
    try {
      await api(`/api/studio/inbox/${entry.id}`, jsonBody('PATCH', { read: next }))
      setRead(next)
      onReadChange()
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }
  useEffect(() => { if (!entry.read) void update(true) }, [entry.id])

  return <Dialog title={sender(entry)} onClose={onClose} busy={pending}>
    <p className="dialog-subtitle">{fields.Email} · {dateLabel(entry.created, { year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
    {deliveryNotes[entry.delivery] && <p className="delivery-note">{deliveryNotes[entry.delivery]}</p>}
    <div className="brief"><h3>Project brief</h3><p>{fields.Brief}</p></div>
    <dl className="enquiry-details">{details.filter(key => fields[key]).map(key => <div key={key}><dt>{key}</dt><dd>{fields[key]}</dd></div>)}</dl>
    {error && <p className="error-message" role="alert">{error}</p>}
    <div className="dialog-actions">
      <button className="button secondary" onClick={() => update(!read)} disabled={pending}><MailOpen size={16} /> {read ? 'Mark unread' : 'Mark read'}</button>
      <a className="button primary" href={`mailto:${contact}?subject=${encodeURIComponent('Re: Your Bombay Bug enquiry')}`}><Mail size={16} /> Reply by email</a>
    </div>
  </Dialog>
}
