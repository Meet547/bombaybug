import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { MEDIA_CATALOG } from '../bombay-bug-react/src/studio/catalog.js'
import { BACKGROUNDS } from '../bombay-bug-react/src/studio/backgrounds.js'
import { contentError, contentField } from '../bombay-bug-react/src/studio/content.js'
import { FONT_OPTIONS, FONT_ROLES } from '../bombay-bug-react/src/studio/fonts.js'
import { WEB3FORMS_ACCESS_KEY } from '../bombay-bug-react/src/studio/contact.js'
import { MAX_PROJECT_GALLERY, MAX_PROJECT_OUTCOMES, PROJECT_LIMITS, projectProblem } from '../bombay-bug-react/src/studio/projects.js'

const mediaKeys = new Set([...MEDIA_CATALOG.map(({ key }) => key), ...BACKGROUNDS.map(([key]) => key)])
const fontKeys = new Set(FONT_ROLES.map(([key]) => key))
const routes = new Set(['/', '/about', '/work', '/branding', '/tech', '/automation', '/marketing', '/contact-us', '/privacy-terms'])
const reporterDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' })
const maximumUpload = 8 * 1024 * 1024
const sessionLength = 12 * 60 * 60 * 1000
const contactFields = ['First name', 'Last name', 'Company', 'Location', 'Phone', 'Email', 'Budget', 'Brief', 'Brief link', 'How did you hear about us']
const uploadTypes = {
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
  'image/jpeg': (b) => b.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')),
  'image/webp': (b) => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP',
  'image/gif': (b) => /^GIF8[79]a$/.test(b.toString('ascii', 0, 6)),
  'image/avif': (b) => b.toString('ascii', 4, 8) === 'ftyp' && /avi[fs]/.test(b.toString('ascii', 8, 32)),
  'font/woff2': (b) => b.length >= 48 && b.toString('ascii', 0, 4) === 'wOF2' && b.readUInt32BE(8) === b.length,
}

function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(JSON.stringify(value))
}

async function body(req, max) {
  if (Number(req.headers['content-length']) > max) {
    req.resume()
    fail(413, 'This file or message is too large.')
  }
  const chunks = []
  let length = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length
    if (length > max) {
      req.resume()
      fail(413, 'This file or message is too large.')
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function readJson(req) {
  const bytes = await body(req, 24_000)
  if (!req.headers['content-type']?.startsWith('application/json')) fail(415, 'Send a JSON request.')
  try {
    const data = JSON.parse(bytes)
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error()
    return data
  } catch {
    fail(400, 'The request could not be read.')
  }
}

function digest(value) {
  return createHash('sha256').update(value).digest()
}

function sameOrigin(req) {
  try {
    const origin = new URL(req.headers.origin)
    return ['https:', 'http:'].includes(origin.protocol) && origin.host === req.headers.host
  } catch {
    return false
  }
}

function isLocal(req) {
  const loopbackHost = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(req.headers.host ?? '')
  return loopbackHost && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
}

function chartDates(days) {
  const today = new Date(reporterDate.format(new Date()) + 'T00:00:00Z')
  return Array.from({ length: days }, (_, index) =>
    new Date(today.getTime() - (days - 1 - index) * 86_400_000).toISOString().slice(0, 10))
}

export function createStudio({ allowLocal = false, deliver = fetch } = {}) {
  const password = process.env.STUDIO_PASSWORD || '777777'
  const folder = resolve(process.env.STUDIO_DATA_DIR || '.studio-data')
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(resolve(folder, 'studio.sqlite'))
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS settings (kind TEXT, key TEXT, value TEXT NOT NULL, PRIMARY KEY (kind, key));
    CREATE TABLE IF NOT EXISTS uploads (hash TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS work_projects (
      id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, revision INTEGER NOT NULL,
      published INTEGER NOT NULL, payload TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS views (id TEXT PRIMARY KEY, day TEXT NOT NULL, path TEXT NOT NULL, visit TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS views_day ON views(day);
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY, created INTEGER NOT NULL, payload TEXT NOT NULL,
      delivery TEXT NOT NULL DEFAULT 'pending', read INTEGER NOT NULL DEFAULT 0
    );
  `)

  const signingKey = randomBytes(32)
  const sign = (value) => createHmac('sha256', signingKey).update(value).digest('hex')
  let attempts = 0
  let nextWindow = 0
  function authenticated(req) {
    if (!password) return allowLocal && isLocal(req)
    const header = req.headers.authorization
    const bearer = header?.startsWith('Bearer ') ? header.slice(7).trim() : null
    const token = bearer || req.headers.cookie?.match(/(?:^|; )bb_studio=([\w.]+)(?:;|$)/)?.[1]
    if (!token) return false
    const [expires, nonce, signature] = token.split('.')
    return Number(expires) > Date.now() && /^[a-f0-9]{64}$/.test(signature ?? '') &&
      timingSafeEqual(Buffer.from(signature), Buffer.from(sign(`${expires}.${nonce}`)))
  }
  function cookie(req, res, value, maxAge) {
    const secure = !isLocal(req) || req.socket.encrypted || req.headers.origin?.startsWith('https:')
    res.setHeader('Set-Cookie', `bb_studio=${value}; Path=/api/studio; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`)
  }

  function settings() {
    const result = { images: {}, fonts: {}, content: {}, projects: projects(true) }
    for (const { kind, key, value } of db.prepare('SELECT * FROM settings').all()) {
      if (kind !== 'projects' && Object.hasOwn(result, kind)) result[kind][key] = JSON.parse(value)
    }
    return result
  }

  function projectRecord(row) {
    return { ...JSON.parse(row.payload), id: row.id, publishedAt: row.created_at }
  }

  function studioProject(row) {
    return { ...projectRecord(row), published: Boolean(row.published), revision: row.revision }
  }

  function projects(publicOnly = false) {
    const rows = db.prepare('SELECT * FROM work_projects WHERE published = 1 OR ? ORDER BY created_at DESC, id DESC').all(Number(!publicOnly))
    return rows.map(publicOnly ? projectRecord : studioProject)
  }

  async function publishProject(req, id) {
    const contentType = req.headers['content-type'] ?? ''
    if (!contentType.startsWith('multipart/form-data;')) fail(415, 'Choose project images and publish from Studio.')
    const bytes = await body(req, (MAX_PROJECT_GALLERY + MAX_PROJECT_OUTCOMES + 1) * maximumUpload + 128_000)
    let form, data
    try {
      form = await new Response(bytes, { headers: { 'Content-Type': contentType } }).formData()
      const details = form.get('project')
      if (typeof details !== 'string') throw new Error()
      data = JSON.parse(details)
    } catch {
      fail(400, 'The project upload could not be read.')
    }
    const problem = projectProblem(data)
    if (problem) fail(400, problem)

    const row = db.prepare('SELECT * FROM work_projects WHERE id = ?').get(id)
    if (data.revision !== (row?.revision ?? 0)) fail(409, 'This project changed in another tab. Reopen it to edit the latest version.')
    const previous = row ? projectRecord(row) : null
    const previousOutcomeImages = previous && Array.isArray(previous.outcomes)
      ? previous.outcomes.map(item => item?.image?.src).filter(Boolean)
      : []
    const previousImages = new Set(previous ? [previous.img, ...previous.gallery.map(image => image.src), ...previousOutcomeImages] : [])
    const uploads = []

    async function prepareImage(image, field) {
      if (!image || typeof image.alt !== 'string' || image.alt.length > PROJECT_LIMITS.alt) fail(400, 'Check the project image descriptions.')
      const file = form.get(field)
      const isStaticAsset = typeof image.src === 'string' && /^\/(?:wf|cdn\.prod\.website-files\.com|images)\/[^?#\s]+$/.test(image.src)
      if (file == null && (previousImages.has(image.src) || isStaticAsset)) return { src: image.src, alt: image.alt.trim() }
      if (!file || typeof file === 'string' || !file.type.startsWith('image/') || !Object.hasOwn(uploadTypes, file.type)) {
        fail(415, 'Choose PNG, JPEG, WebP, GIF or AVIF project images.')
      }
      if (file.size > maximumUpload) fail(413, 'Project images must be 8 MB or smaller.')
      const buffer = Buffer.from(await file.arrayBuffer())
      if (!uploadTypes[file.type](buffer)) fail(400, 'A project image could not be read.')
      const hash = digest(buffer).toString('hex')
      uploads.push([hash, file.type, buffer])
      return { src: `/api/site/asset/${hash}`, alt: image.alt.trim() }
    }

    const cover = await prepareImage(data.cover, 'cover')
    const gallery = await Promise.all(data.gallery.map((image, index) => prepareImage(image, `gallery-${index}`)))
    const processSteps = Array.isArray(data.processSteps)
      ? data.processSteps.map(step => ({ title: String(step?.title || '').trim() })).filter(step => step.title)
      : []
    const outcomes = Array.isArray(data.outcomes)
      ? await Promise.all(data.outcomes.map(async (item, index) => {
          const title = String(item?.title || '').trim()
          const deliverables = Array.isArray(item?.deliverables)
            ? item.deliverables.map(d => String(d || '').trim()).filter(Boolean).slice(0, 12)
            : []
          const image = item?.image ? await prepareImage(item.image, `outcome-${index}`) : null
          return { title, deliverables, image }
        }))
      : []
    const slug = typeof data.slug === 'string'
      ? data.slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, PROJECT_LIMITS.slug)
      : ''
    const payload = JSON.stringify({
      ...(slug ? { slug } : {}),
      title: data.title.trim(),
      headline: String(data.headline || '').trim(),
      desc: data.desc.trim(),
      details: data.details.trim(),
      ask: String(data.ask || '').trim(),
      processSteps,
      outcomes: outcomes.filter(o => o.title || o.image || o.deliverables.length),
      results: String(data.results || '').trim(),
      testimonialQuote: String(data.testimonialQuote || '').trim(),
      testimonialAuthor: String(data.testimonialAuthor || '').trim(),
      testimonialRole: String(data.testimonialRole || '').trim(),
      industry: data.industry,
      categories: [...new Set(data.categories)],
      externalHref: data.externalHref.trim(),
      img: cover.src,
      coverAlt: cover.alt,
      gallery,
    })
    db.exec('BEGIN IMMEDIATE')
    try {
      const latest = db.prepare('SELECT revision FROM work_projects WHERE id = ?').get(id)
      if (data.revision !== (latest?.revision ?? 0)) fail(409, 'This project changed in another tab. Reopen it to edit the latest version.')
      const insert = db.prepare('INSERT OR IGNORE INTO uploads VALUES (?, ?, ?)')
      for (const upload of uploads) insert.run(...upload)
      const saved = db.prepare(`
        INSERT INTO work_projects VALUES (?, ?, 1, 1, ?)
        ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, published = 1, revision = work_projects.revision + 1
        RETURNING *
      `).get(id, Date.now(), payload)
      db.exec('COMMIT')
      return studioProject(saved)
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  function traffic(days) {
    const dates = chartDates(days)
    const since = dates[0]
    const totals = db.prepare('SELECT count(*) AS views, count(DISTINCT visit) AS visits FROM views WHERE day >= ?').get(since)
    const daily = new Map(db.prepare('SELECT day, count(*) AS views FROM views WHERE day >= ? GROUP BY day').all(since).map(row => [row.day, row.views]))
    return {
      ...totals,
      daily: dates.map(day => ({ day, views: daily.get(day) || 0 })),
      pages: db.prepare('SELECT path, count(*) AS views FROM views WHERE day >= ? GROUP BY path ORDER BY views DESC, path LIMIT 8').all(since),
    }
  }

  function emails(offset, limit, query = '') {
    return db.prepare(`
      SELECT * FROM enquiries
      WHERE instr(lower(payload), lower(?)) > 0
         OR instr(lower(json_extract(payload, '$."First name"') || ' ' || json_extract(payload, '$."Last name"')), lower(?)) > 0
      ORDER BY id DESC LIMIT ? OFFSET ?
    `).all(query, query, limit, offset).map(({ payload, ...row }) => ({
      ...row, fields: JSON.parse(payload),
    }))
  }

  async function submitContact(req, res) {
    const data = await readJson(req)
    if (data.botcheck) fail(400, 'The enquiry could not be sent.')
    const fields = Object.fromEntries(contactFields.map(key => [key, typeof data[key] === 'string' ? data[key].trim() : '']))
    const required = ['First name', 'Last name', 'Location', 'Phone', 'Email']
    if (required.some(key => !fields[key]) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.Email) ||
      contactFields.some(key => fields[key].length > (key === 'Brief' ? 8000 : 500))) fail(400, 'Please check the required fields and try again.')
    fields['Sent from page'] = routes.has(data.page) ? data.page : '/'
    const { lastInsertRowid } = db.prepare('INSERT INTO enquiries (created, payload) VALUES (?, ?)').run(Date.now(), JSON.stringify(fields))
    const accessKey = process.env.WEB3FORMS_ACCESS_KEY ?? WEB3FORMS_ACCESS_KEY
    if (!accessKey) {
      db.prepare("UPDATE enquiries SET delivery = 'disabled' WHERE id = ?").run(lastInsertRowid)
      return json(res, 201, { success: true })
    }
    let accepted = false
    try {
      const response = await deliver('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          ...fields,
          access_key: accessKey,
          from_name: 'Bombay Bug website',
          subject: `New enquiry from ${fields['First name']} ${fields['Last name']}`,
          replyto: fields.Email,
          'Sent from page': new URL(fields['Sent from page'], req.headers.origin).href,
        }),
      })
      accepted = response.ok && (await response.json()).success === true
    } catch {
      // The stored copy is available in the dashboard if the provider is unavailable.
    }
    db.prepare('UPDATE enquiries SET delivery = ? WHERE id = ?').run(accepted ? 'accepted' : 'failed', lastInsertRowid)
    json(res, 201, { success: true })
  }

  return async function studio(req, res, next) {
    let url
    try {
      url = new URL(req.url, 'http://localhost')
    } catch {
      return json(res, 400, { error: 'Invalid request URL.' })
    }
    const { pathname } = url
    if (!pathname.startsWith('/api/site/') && !pathname.startsWith('/api/studio/')) {
      next()
      return
    }
    try {
      const method = req.method
      if (method !== 'GET' && method !== 'HEAD' && !sameOrigin(req)) fail(403, 'Open the site directly and try again.')

      if (method === 'GET' && pathname === '/api/site/settings') return json(res, 200, settings())
      if ((method === 'GET' || method === 'HEAD') && /^\/api\/site\/asset\/[a-f0-9]{64}$/.test(pathname)) {
        const asset = db.prepare('SELECT mime, bytes FROM uploads WHERE hash = ?').get(pathname.split('/').at(-1))
        if (!asset) fail(404, 'Asset missing.')
        res.writeHead(200, { 'Content-Type': asset.mime, 'Content-Length': asset.bytes.length, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
        return res.end(method === 'HEAD' ? undefined : asset.bytes)
      }
      if (method === 'POST' && pathname === '/api/site/view') {
        const { path, id, visit } = await readJson(req)
        const uuid = /^[a-f0-9-]{36}$/
        const isWorkRoute = typeof path === 'string' && /^\/work\/[a-z0-9-]+$/i.test(path)
        if ((!routes.has(path) && !isWorkRoute) || typeof id !== 'string' || !uuid.test(id) || typeof visit !== 'string' || !uuid.test(visit)) fail(400, 'Invalid page view.')
        db.prepare('INSERT OR IGNORE INTO views VALUES (?, ?, ?, ?)').run(id, reporterDate.format(new Date()), path, visit)
        return json(res, 200, { success: true })
      }
      if (method === 'POST' && pathname === '/api/site/contact') return await submitContact(req, res)

      if (pathname === '/api/studio/session') {
        if (method === 'GET') return json(res, 200, { signedIn: authenticated(req), available: Boolean(password) || (allowLocal && isLocal(req)), local: !password && allowLocal && isLocal(req) })
        if (method === 'DELETE') {
          cookie(req, res, '', 0)
          return json(res, 200, { success: true })
        }
        if (method === 'POST') {
          if (!password) fail(503, 'Set STUDIO_PASSWORD on the server to sign in.')
          if (Date.now() >= nextWindow) {
            attempts = 0
            nextWindow = Date.now() + 60_000
          }
          if (attempts >= 12) fail(429, 'Too many attempts. Try again in a minute.')
          const data = await readJson(req)
          if (typeof data.password !== 'string' || !timingSafeEqual(digest(password), digest(data.password))) {
            attempts++
            fail(401, 'That password did not match.')
          }
          const value = `${Date.now() + sessionLength}.${randomBytes(16).toString('hex')}`
          const token = `${value}.${sign(value)}`
          if (!data.memoryOnly) {
            cookie(req, res, token, sessionLength / 1000)
          }
          return json(res, 200, { signedIn: true, token })
        }
      }

      if (!pathname.startsWith('/api/studio/')) fail(404, 'Endpoint missing.')
      if (!authenticated(req)) fail(401, 'Sign in to access Studio.')
      if (method === 'GET' && pathname === '/api/studio/projects') return json(res, 200, { projects: projects() })
      const projectId = pathname.match(/^\/api\/studio\/projects\/([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/)?.[1]
      if (projectId && method === 'PUT') return json(res, 200, { project: await publishProject(req, projectId) })
      if (projectId && method === 'PATCH') {
        const { revision, published } = await readJson(req)
        if (!Number.isSafeInteger(revision) || published !== false) fail(400, 'Choose a valid project to unpublish.')
        const row = db.prepare('UPDATE work_projects SET published = 0, revision = revision + 1 WHERE id = ? AND revision = ? RETURNING *').get(projectId, revision)
        if (!row) fail(409, 'This project changed in another tab. Reopen the Projects section.')
        return json(res, 200, { project: studioProject(row) })
      }
      if (method === 'GET' && pathname === '/api/studio/overview') {
        const days = url.searchParams.get('days') === '30' ? 30 : 7
        return json(res, 200, {
          ...traffic(days),
          enquiries: db.prepare('SELECT count(*) AS count FROM enquiries WHERE created >= ?').get(Date.parse(chartDates(days)[0] + 'T00:00:00+05:30')).count,
          unread: db.prepare('SELECT count(*) AS count FROM enquiries WHERE read = 0').get().count,
          recent: emails(0, 4),
        })
      }
      if (method === 'GET' && pathname === '/api/studio/inbox') {
        const offset = Math.min(1_000_000, Math.max(0, Math.trunc(Number(url.searchParams.get('offset'))) || 0))
        const entries = emails(offset, 21, url.searchParams.get('q')?.trim().slice(0, 150) || '')
        return json(res, 200, { entries: entries.slice(0, 20), more: entries.length > 20 })
      }
      if (method === 'PATCH' && /^\/api\/studio\/inbox\/\d+$/.test(pathname)) {
        const { read } = await readJson(req)
        if (typeof read !== 'boolean') fail(400, 'Choose a read status.')
        if (!db.prepare('UPDATE enquiries SET read = ? WHERE id = ?').run(Number(read), Number(pathname.split('/').at(-1))).changes) fail(404, 'Enquiry missing.')
        return json(res, 200, { success: true })
      }
      if (pathname === '/api/studio/content') {
        const key = url.searchParams.get('key')
        const field = contentField(key)
        if (!field) fail(400, 'This content field is unavailable.')
        if (method === 'DELETE') {
          db.prepare("DELETE FROM settings WHERE kind = 'content' AND key = ?").run(key)
          return json(res, 200, { value: null })
        }
        if (method === 'PUT') {
          const { value } = await readJson(req)
          const error = contentError(field, typeof value === 'string' ? value.trim() : value)
          if (error) fail(400, error)
          const saved = value.trim()
          db.prepare("INSERT OR REPLACE INTO settings VALUES ('content', ?, ?)").run(key, JSON.stringify(saved))
          return json(res, 200, { value: saved })
        }
      }
      if (pathname === '/api/studio/image' || pathname === '/api/studio/font') {
        const image = pathname.endsWith('/image')
        const key = url.searchParams.get('key')
        const kind = image ? 'images' : 'fonts'
        if (!(image ? mediaKeys : fontKeys).has(key)) fail(400, 'This setting is unavailable.')
        if (method === 'DELETE') {
          db.prepare('DELETE FROM settings WHERE kind = ? AND key = ?').run(kind, key)
          return json(res, 200, { value: null })
        }
        if (method === 'PUT') {
          let value
          const mime = req.headers['content-type']?.split(';')[0]
          if (!image && mime === 'application/json') {
            const { family } = await readJson(req)
            if (!FONT_OPTIONS.includes(family)) fail(400, 'Choose a font from the list.')
            value = { family }
          } else {
            if (!Object.hasOwn(uploadTypes, mime) || (image ? !mime.startsWith('image/') : mime !== 'font/woff2')) fail(415, image ? 'Choose a PNG, JPEG, WebP, GIF or AVIF image.' : 'Choose a WOFF2 font file.')
            const bytes = await body(req, maximumUpload)
            if (!uploadTypes[mime](bytes)) fail(400, 'This file could not be read.')
            const hash = digest(bytes).toString('hex')
            const src = `/api/site/asset/${hash}`
            value = image ? src : { url: src }
            db.exec('BEGIN IMMEDIATE')
            try {
              db.prepare('INSERT OR IGNORE INTO uploads VALUES (?, ?, ?)').run(hash, mime, bytes)
              db.prepare('INSERT OR REPLACE INTO settings VALUES (?, ?, ?)').run(kind, key, JSON.stringify(value))
              db.exec('COMMIT')
            } catch (error) {
              db.exec('ROLLBACK')
              throw error
            }
            return json(res, 200, { value })
          }
          db.prepare('INSERT OR REPLACE INTO settings VALUES (?, ?, ?)').run(kind, key, JSON.stringify(value))
          return json(res, 200, { value })
        }
      }
      fail(404, 'Endpoint missing.')
    } catch (error) {
      if (!error.status) console.error('[studio]', error)
      if (!res.headersSent) json(res, error.status || 500, { error: error.status ? error.message : 'Something went wrong. Try again.' })
    }
  }
}
