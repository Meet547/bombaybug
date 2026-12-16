import { expect, test } from '@playwright/test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { MEDIA_CATALOG } from '../bombay-bug-react/src/studio/catalog.js'
import { imagePath } from './support/helpers.js'

test('the production server keeps published assets and traffic across restarts', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'bombay-restart-'))
  const password = randomUUID()
  const imageKey = MEDIA_CATALOG.find(item => item.name === 'Contact page artwork').key
  let child
  async function stop() {
    if (!child || child.exitCode !== null || child.signalCode !== null) return
    const exited = once(child, 'exit')
    child.kill()
    await exited
  }

  async function start() {
    child = spawn(process.execPath, ['server/start.js'], {
      env: { ...process.env, STUDIO_DATA_DIR: directory, STUDIO_PASSWORD: password, HOST: '127.0.0.1', PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const port = await new Promise((resolve, reject) => {
      let stdout = ''
      let detail = ''
      const timeout = setTimeout(() => reject(new Error('Test server did not start. ' + detail)), 5000)
      child.stderr.on('data', chunk => { detail += chunk })
      child.once('error', error => { clearTimeout(timeout); reject(error) })
      child.once('exit', () => { clearTimeout(timeout); reject(new Error('Test server stopped. ' + detail)) })
      child.stdout.on('data', chunk => {
        stdout += chunk
        const match = stdout.match(/listening on port (\d+)/)
        if (match) { clearTimeout(timeout); resolve(match[1]) }
      })
    })
    const base = 'http://127.0.0.1:' + port
    const call = (path, options) => fetch(base + path, options)
    const json = { Origin: base, 'Content-Type': 'application/json' }
    const response = await call('/api/studio/session', { method: 'POST', headers: json, body: JSON.stringify({ password }) })
    expect(response.ok).toBe(true)
    const Cookie = response.headers.get('set-cookie').split(';')[0]
    return { base, call, json, Cookie }
  }

  try {
    const { base, call, json, Cookie } = await start()
    const uploaded = await readFile(imagePath)
    const invalid = await call(`/api/studio/image?key=${encodeURIComponent(imageKey)}`, {
      method: 'PUT', headers: { Origin: base, Cookie, 'Content-Type': 'image/webp' }, body: 'invalid file',
    })
    expect(invalid.status).toBe(400)
    const saved = await call(`/api/studio/image?key=${encodeURIComponent(imageKey)}`, {
      method: 'PUT', headers: { Origin: base, Cookie, 'Content-Type': 'image/webp' }, body: uploaded,
    })
    expect(saved.status).toBe(200)
    const { value: url } = await saved.json()
    const font = await call('/api/studio/font?key=aeonik', {
      method: 'PUT', headers: { ...json, Cookie }, body: JSON.stringify({ family: 'Georgia' }),
    })
    expect(font.status).toBe(200)
    for (const [key, value] of [['home.hero.title', 'A persisted headline'], ['home.hero.contact.url', '/about']]) {
      const updated = await call(`/api/studio/content?key=${key}`, {
        method: 'PUT', headers: { ...json, Cookie }, body: JSON.stringify({ value }),
      })
      expect(updated.status).toBe(200)
    }
    for (const [key, value] of [['missing.field', 'Test'], ['home.hero.contact.url', '//outside.example.test']]) {
      const invalid = await call(`/api/studio/content?key=${key}`, {
        method: 'PUT', headers: { ...json, Cookie }, body: JSON.stringify({ value }),
      })
      expect(invalid.status).toBe(400)
    }
    const view = { path: '/', id: randomUUID(), visit: randomUUID() }
    for (let index = 0; index < 2; index++) {
      expect((await call('/api/site/view', { method: 'POST', headers: json, body: JSON.stringify(view) })).status).toBe(200)
    }

    const oldCookie = Cookie
    await stop()
    const restarted = await start()
    const settings = await (await restarted.call('/api/site/settings')).json()
    expect(settings).toEqual({
      images: { [imageKey]: url },
      fonts: { aeonik: { family: 'Georgia' } },
      content: { 'home.hero.title': 'A persisted headline', 'home.hero.contact.url': '/about' },
    })
    const asset = await restarted.call(url)
    expect(asset.headers.get('content-type')).toBe('image/webp')
    expect(Buffer.from(await asset.arrayBuffer())).toEqual(uploaded)
    const headers = await restarted.call(url, { method: 'HEAD' })
    expect(headers.status).toBe(200)
    expect(Number(headers.headers.get('content-length'))).toBe(uploaded.length)
    const report = await (await restarted.call('/api/studio/overview', { headers: { Cookie: restarted.Cookie } })).json()
    expect(report).toMatchObject({ views: 1, visits: 1 })
    expect((await restarted.call('/api/studio/overview', { headers: { Cookie: oldCookie } })).status).toBe(401)
  } finally {
    await stop()
    await rm(directory, { recursive: true, force: true })
  }
})
