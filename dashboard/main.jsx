import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight, CheckCircle2, ChevronRight, FolderKanban, Image, LayoutDashboard, LockKeyhole, LogOut, Mail, Type, FilePenLine,
} from 'lucide-react'
import Overview from './Overview'
import Inbox, { MessageDialog } from './Inbox'
import { AppearanceEditor, Fonts, ImageLibrary } from './Appearance'
import { ContentEditor, ContentLibrary } from './Content'
import Projects from './Projects'
import { api, jsonBody, setAuthToken } from './api'
import './studio.css'

const sections = [
  ['overview', 'Overview', LayoutDashboard],
  ['inbox', 'Inbox', Mail],
  ['projects', 'Projects', FolderKanban],
  ['content', 'Text & Links', FilePenLine],
  ['images', 'Images', Image],
  ['fonts', 'Fonts', Type],
]

const updates = 'BroadcastChannel' in window ? new BroadcastChannel('bombay-bug-studio') : null

function announcePublish() {
  updates?.postMessage('published')
}

function currentSection() {
  return sections.find(([id]) => location.hash === '#' + id)?.[0] || 'overview'
}

function Brand() {
  return <a href="#overview" className="brand" aria-label="Bombay Bug Studio home"><span className="brand-mark" aria-hidden="true">b<span>.</span></span><span>Bombay Bug<small>Site Studio</small></span></a>
}

function SignIn({ session, onSignIn, error, onRetry }) {
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [problem, setProblem] = useState('')
  async function submit(event) {
    event.preventDefault()
    setProblem('')
    if (!/^\d{6}$/.test(password)) {
      setProblem('Enter the 6-digit numeric password.')
      return
    }
    setPending(true)
    try {
      const next = await api('/api/studio/session', jsonBody('POST', { password, memoryOnly: true }))
      if (next.signedIn) {
        setAuthToken(next.token)
        onSignIn()
      }
    } catch (err) {
      setProblem(err.message)
    } finally {
      setPending(false)
    }
  }

  return <main className="signin-shell">
    <div className="signin-card panel">
      <Brand />
      <span className="tile-icon green"><LockKeyhole size={21} /></span>
      <h1>Sign in to Studio</h1>
      {error ? <><p className="error-message" role="alert">{error}</p><button className="button secondary" onClick={onRetry}>Try again</button></> :
        !session ? <p role="status">Checking access…</p> :
        !session.available ? <p>Set <code>STUDIO_PASSWORD</code> on the site server to enable sign-in.</p> :
        <form onSubmit={submit}>
          <p>Enter the 6-digit numeric password to access Studio.</p>
          <label className="field-label">Password<input autoComplete="off" autoFocus inputMode="numeric" maxLength={6} pattern="[0-9]{6}" placeholder="••••••" required type="password" value={password} onChange={event => setPassword(event.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
          {problem && <p className="error-message" role="alert">{problem}</p>}
          <button className="button primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        </form>}
    </div>
  </main>
}

function Studio() {
  const [session, setSession] = useState({ signedIn: false, available: true, local: false })
  const [error, setError] = useState('')
  const [section, setSection] = useState(currentSection)
  const [settings, setSettings] = useState(null)
  const [data, setData] = useState(null)
  const [days, setDays] = useState(7)
  const [revision, setRevision] = useState(0)
  const [editor, setEditor] = useState(null)
  const [message, setMessage] = useState(null)
  const [notice, setNotice] = useState('')
  const [reportError, setReportError] = useState('')
  const [settingsError, setSettingsError] = useState('')
  const [retry, setRetry] = useState(0)

  function lockSession() {
    setAuthToken('')
    setData(null)
    setMessage(null)
    setEditor(null)
    setSession({ signedIn: false, available: true, local: false })
  }

  function openSession() {
    setError('')
    setSession({ signedIn: true, available: true, local: false })
  }

  useEffect(() => {
    setAuthToken('')
    fetch('/api/studio/session', { method: 'DELETE' }).catch(() => {})
  }, [])
  useEffect(() => {
    const navigate = () => {
      setSection(currentSection())
      setMessage(null)
      setEditor(null)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timeout)
  }, [notice])
  useEffect(() => {
    if (!session?.signedIn) return
    let live = true
    setSettingsError('')
    api('/api/site/settings').then(value => { if (live) setSettings(value) }).catch(err => { if (live) setSettingsError(err.message) })
    return () => { live = false }
  }, [session, retry])
  useEffect(() => {
    if (!session?.signedIn) return
    let live = true
    setReportError('')
    api(`/api/studio/overview?days=${days}`).then(value => {
      if (live) setData(value)
    }).catch(err => {
      if (!live) return
      if (err.status === 401) lockSession()
      else setReportError(err.message)
    })
    return () => { live = false }
  }, [session, days, revision, section, retry])

  function saveSetting(type, key, value, text) {
    const collection = { image: 'images', font: 'fonts', content: 'content' }[type]
    setSettings(prev => {
      const next = { ...prev[collection] }
      if (value === null) delete next[key]
      else next[key] = value
      return { ...prev, [collection]: next }
    })
    setEditor(null)
    setNotice(text)
    announcePublish()
  }

  async function signOut() {
    try {
      await api('/api/studio/session', { method: 'DELETE' })
    } catch {
      // Clear local state regardless of server response.
    }
    lockSession()
  }

  if (!session?.signedIn) return <SignIn session={session} onSignIn={openSession} error={error} onRetry={openSession} />

  const label = sections.find(([id]) => id === section)[1]
  const needsSettings = ['images', 'fonts', 'content'].includes(section)
  const sectionError = section === 'overview' ? reportError : needsSettings ? settingsError : ''
  return <div className="studio-shell">
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Studio navigation">
        {sections.map(([id, name, Icon]) => <a key={id} href={`#${id}`} aria-current={section === id ? 'page' : undefined}><Icon size={19} /><span>{name}</span>{id === 'inbox' && data?.unread > 0 && <small>{data.unread}</small>}</a>)}
      </nav>
      {!session.local && <div className="sidebar-foot"><button onClick={signOut}><LogOut size={18} /> Sign out</button></div>}
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumbs"><span>Site Studio</span><ChevronRight size={15} /><strong>{label}</strong></div><a className="button secondary top-visit" href="/" target="_blank" rel="noreferrer">View website <ArrowUpRight size={16} /></a></header>
      <main className="workspace-content" id="dashboard-content">
        {sectionError && <div className="panel load-error"><p className="error-message" role="alert">{sectionError}</p><button className="button secondary" onClick={() => setRetry(retry + 1)}>Try again</button></div>}
        {(!data && section === 'overview' || !settings && needsSettings) && !sectionError && <p className="loading" role="status">Loading {label.toLowerCase()}…</p>}
        {data && section === 'overview' && <Overview data={data} days={days} onDays={setDays} onOpen={setMessage} onRefresh={() => setRevision(value => value + 1)} />}
        {section === 'inbox' && <Inbox onOpen={setMessage} revision={revision} />}
        {section === 'projects' && <Projects onPublish={msg => { announcePublish(); setNotice(msg) }} />}
        {settings && section === 'content' && <ContentLibrary content={settings.content ?? {}} onEdit={item => setEditor({ type: 'content', item })} />}
        {settings && section === 'images' && <ImageLibrary images={settings.images} onEdit={item => setEditor({ type: 'image', item })} />}
        {settings && section === 'fonts' && <Fonts fonts={settings.fonts} onEdit={item => setEditor({ type: 'font', item })} />}
      </main>
    </div>
    {editor?.type === 'content' && <ContentEditor key={editor.item.key} field={editor.item} saved={settings.content?.[editor.item.key]} onSave={saveSetting} onClose={() => setEditor(null)} />}
    {editor && editor.type !== 'content' && <AppearanceEditor key={editor.item.key || editor.item[0]} editor={editor} settings={settings} onSave={saveSetting} onClose={() => setEditor(null)} />}
    {message && <MessageDialog key={message.id} entry={message} onClose={() => setMessage(null)} onReadChange={() => setRevision(value => value + 1)} />}
    {notice && <div className="notice" role="status"><CheckCircle2 size={19} /> {notice}</div>}
  </div>
}

createRoot(document.getElementById('studio')).render(<Studio />)
