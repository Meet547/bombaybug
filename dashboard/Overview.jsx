import { Activity, ArrowRight, FilePenLine, Image, Inbox, Mail, MousePointer2, RefreshCw, Type, Users } from 'lucide-react'
import { dateLabel, number, sender } from './api'

const pageNames = {
  '/': 'Home', '/about': 'About', '/work': 'Our Work', '/branding': 'Branding',
  '/tech': 'Technology', '/automation': 'Automation', '/marketing': 'Marketing',
  '/contact-us': 'Contact', '/privacy-terms': 'Privacy & Terms',
}

function pageLabel(path) {
  if (pageNames[path]) return pageNames[path]
  if (path.startsWith('/work/')) {
    const slug = path.slice('/work/'.length).replace(/-/g, ' ')
    return `Work · ${slug.replace(/\b\w/g, ch => ch.toUpperCase())}`
  }
  return path
}

function TrafficChart({ daily, total }) {
  const today = daily.at(-1)?.day
  const peak = Math.max(4, ...daily.map(item => item.views))
  const top = Math.ceil(peak / 4) * 4
  const ticks = [top, top * .75, top / 2, top / 4, 0]
  const labelStep = daily.length > 7 ? 5 : 1
  return (
    <div className="chart" role="group" aria-label="Page views by day">
      <div className="chart-axis" aria-hidden="true">
        {ticks.map(value => <span key={value}>{number(value)}</span>)}
      </div>
      <div className="chart-plot">
        <div className="chart-grid" aria-hidden="true">{ticks.map(value => <span key={value} />)}</div>
        <div className="chart-bars" style={{ '--days': daily.length }}>
          {daily.map(({ day, views }) => (
            <div key={day} className="chart-column" title={`${dateLabel(day)} · ${number(views)} page views`}>
              <div className={day === today ? 'bar today' : 'bar'} style={{ height: `${100 * views / top}%` }} />
            </div>
          ))}
        </div>
        {!total && <div className="chart-empty"><Activity size={19} /><strong>No page views yet</strong><span>Visits appear after a visitor accepts analytics.</span></div>}
        <div className="chart-dates" aria-hidden="true">
          {daily.filter((_, index) => index % labelStep === 0 || index === daily.length - 1).map(item => <span key={item.day}>{dateLabel(item.day)}</span>)}
        </div>
        <ul className="sr-only">{daily.map(item => <li key={item.day}>{dateLabel(item.day)}, {number(item.views)} page views</li>)}</ul>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, hint, color }) {
  return <article className="panel stat"><span className={`tile-icon ${color}`}><Icon size={19} /></span><div><p>{label}</p><strong>{number(value)}</strong><span>{hint}</span></div></article>
}

export function MessageList({ entries, onOpen }) {
  return (
    <ul className="message-list">
      {entries.map(entry => (
        <li key={entry.id}>
          <button className={`message-row ${entry.read ? '' : 'unread'}`} onClick={() => onOpen(entry)}>
            <span className="avatar">{sender(entry).split(' ').slice(0, 2).map(name => name[0]).join('')}</span>
            <span className="message-summary"><strong>{sender(entry)}{!entry.read && <i aria-label="Unread" />}</strong><span>{entry.fields.Company} · {entry.fields.Brief}</span></span>
            <time dateTime={new Date(entry.created).toISOString()}>{dateLabel(entry.created)}</time>
            <ArrowRight size={17} className="message-arrow" />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, description }) {
  return <div className="empty-state"><span className="tile-icon neutral"><Icon size={20} /></span><strong>{title}</strong>{description && <p>{description}</p>}</div>
}

export default function Overview({ data, days, onDays, onOpen, onRefresh }) {
  const { views, visits, enquiries, unread, pages, recent, daily } = data
  return (
    <>
      <div className="page-heading">
        <div><h1>Overview</h1><p>See how your site is doing and what needs your attention.</p></div>
        <div className="report-actions">
          <label className="range-control"><span className="sr-only">Report date range</span><select value={days} onChange={event => onDays(Number(event.target.value))}><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></label>
          <button type="button" className="button secondary" onClick={onRefresh}><RefreshCw size={15} /> Refresh</button>
        </div>
      </div>
      <section className="stats-grid" aria-label="Website activity">
        <Stat icon={Activity} label="Page views" value={views} hint="Pages loaded and visited" color="green" />
        <Stat icon={Users} label="Visits" value={visits} hint="Distinct browser visits" color="sand" />
        <Stat icon={Mail} label="New enquiries" value={enquiries} hint={unread ? `${number(unread)} unread in your inbox` : 'None unread in your inbox'} color="purple" />
      </section>
      <section className="reports-grid" aria-label="Traffic report">
        <article className="panel chart-panel">
          <div className="panel-heading"><div><h2>Site traffic</h2><p>Daily page views from visitors who accept analytics.</p></div><span className="chart-legend"><i /> Page views</span></div>
          <TrafficChart daily={daily} total={views} />
        </article>
        <article className="panel top-pages">
          <div className="panel-heading"><div><h2>Top pages</h2><p>Most viewed in this period.</p></div></div>
          {pages.length ? <ol className="ranked-pages">{pages.map(({ path, views: count }) => (
            <li key={path}><div><a href={path} target="_blank" rel="noreferrer">{pageLabel(path)}</a><span>{number(count)}</span></div><div className="rank-track"><div style={{ width: `${100 * count / pages[0].views}%` }} /></div></li>
          ))}</ol> : <EmptyState icon={MousePointer2} title="No page activity yet" />}
        </article>
      </section>
      <section className="reports-grid lower-grid" aria-label="Website management">
        <article className="panel">
          <div className="panel-heading"><div><h2>Recent enquiries</h2><p>Messages from your website contact form.</p></div><a className="text-link" href="#inbox">View inbox <ArrowRight size={15} /></a></div>
          {recent.length ? <MessageList entries={recent} onOpen={onOpen} /> : <EmptyState icon={Inbox} title="Your inbox is clear" description="New contact form messages will appear here." />}
        </article>
        <article className="panel quick-panel">
          <div className="panel-heading"><div><h2>Website editing</h2></div></div>
          <a className="quick-link" href="#content"><span className="tile-icon purple"><FilePenLine size={19} /></span><span><strong>Edit text &amp; links</strong><small>Change copy and destinations</small></span><ArrowRight size={17} /></a>
          <a className="quick-link" href="#images"><span className="tile-icon green"><Image size={19} /></span><span><strong>Replace images</strong><small>Upload new site artwork</small></span><ArrowRight size={17} /></a>
          <a className="quick-link" href="#fonts"><span className="tile-icon sand"><Type size={19} /></span><span><strong>Change fonts</strong><small>Preview and publish type</small></span><ArrowRight size={17} /></a>
        </article>
      </section>
    </>
  )
}
