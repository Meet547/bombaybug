import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'

const root = fileURLToPath(new URL('../', import.meta.url))
const handoff = await mkdtemp(join(tmpdir(), 'bombay-handoff-'))
const password = String(Math.floor(100000 + Math.random() * 900000))
let server
let browser

async function startServer() {
  const env = { ...process.env }
  for (const key of ['PORT', 'HOST', 'STUDIO_PASSWORD', 'STUDIO_DATA_DIR', 'WEB3FORMS_ACCESS_KEY']) delete env[key]
  server = spawn(process.execPath, ['--env-file-if-exists=.env', 'launch.js'], {
    cwd: handoff,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const base = await new Promise((resolve, reject) => {
    let output = ''
    const timeout = setTimeout(() => reject(new Error('The extracted server did not start. ' + output)), 5000)
    server.stderr.on('data', chunk => { output += chunk })
    server.once('exit', () => { clearTimeout(timeout); reject(new Error(output)) })
    server.once('error', error => { clearTimeout(timeout); reject(error) })
    server.stdout.on('data', chunk => {
      output += chunk
      const match = output.match(/listening on port (\d+)/)
      if (match) { clearTimeout(timeout); resolve('http://127.0.0.1:' + match[1]) }
    })
  })
  return base
}

async function stopServer() {
  if (!server || server.exitCode !== null || server.signalCode !== null) return
  const stopped = once(server, 'exit')
  server.kill()
  await stopped
}

async function signIn(page, base) {
  await page.goto(base + '/dashboard/')
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible()
}

async function chooseImage(page) {
  await page.getByRole('link', { name: 'Images', exact: true }).click()
  await page.getByPlaceholder('Search images…').fill('Contact page artwork')
}

async function publish(page, file) {
  await page.getByRole('button', { name: 'Replace Contact page artwork' }).click()
  await page.locator('dialog input[type=file]').setInputFiles(file)
  await page.getByRole('button', { name: 'Publish', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Image published.')
}

async function checkArtwork(page, match, source) {
  const pictures = page.locator('.chr-wrap img')
  await expect(pictures.first()).toHaveAttribute('src', match)
  await expect(pictures.last()).toHaveAttribute('src', match)
  const picture = pictures.filter({ visible: true }).first()
  assert.equal(await picture.evaluate(async image => { await image.decode(); return image.naturalWidth > 0 }), true)
  const src = await picture.getAttribute('src')
  if (source) {
    assert.equal(await picture.getAttribute('srcset'), null)
    const response = await page.request.get(new URL(src, page.url()).href)
    assert.deepEqual(await response.body(), await readFile(source))
  }
  return src
}

try {
  for (const name of ['Website', 'Dashboard']) {
    const archive = join(root, 'release', `Bombay-Bug-${name}.zip`)
    execFileSync('unzip', ['-tq', archive])
    execFileSync('unzip', ['-oq', archive, '-d', handoff])
  }
  await writeFile(join(handoff, '.env'), `STUDIO_PASSWORD=${password}\nPORT=0\n`)
  const base = await startServer()
  const first = join(handoff, 'dist/images/about-values/stay-curious.webp')
  const second = join(handoff, 'dist/images/about-values/make-it-matter.webp')

  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH })
  const owner = await browser.newPage({ reducedMotion: 'reduce' })
  const visitor = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  const freshVisitor = await browser.newPage({ reducedMotion: 'reduce' })
  const stats = async (page, origin = base) => (await page.request.get(origin + '/api/studio/overview')).json()

  await signIn(owner, base)
  assert.equal((await stats(owner)).views, 0)
  await visitor.goto(base + '/contact-us')
  await checkArtwork(visitor, /contact-image/)
  await chooseImage(owner)
  await publish(owner, first)
  await visitor.reload()
  const firstUpload = await checkArtwork(visitor, /^\/api\/site\/asset\//, first)

  await publish(owner, second)
  const delayedSettings = async route => {
    const response = await route.fetch()
    await delay(2200)
    await route.fulfill({ response })
  }
  // Slow settings requests must still update a public page after its initial render.
  await visitor.route('**/api/site/settings', delayedSettings)
  await visitor.reload()
  const replacement = await checkArtwork(visitor, /^\/api\/site\/asset\//, second)
  assert.notEqual(replacement, firstUpload)
  await visitor.unroute('**/api/site/settings', delayedSettings)

  await freshVisitor.goto(base + '/contact-us')
  assert.equal(await checkArtwork(freshVisitor, /^\/api\/site\/asset\//, second), replacement)
  assert.equal((await stats(owner)).views, 0)
  for (const page of [visitor, freshVisitor]) {
    const tracked = page.waitForResponse(response => response.url().endsWith('/api/site/view') && response.ok())
    await page.getByRole('button', { name: 'Accept', exact: true }).click()
    await tracked
  }
  const countedReload = visitor.waitForResponse(response => response.url().endsWith('/api/site/view') && response.ok())
  await visitor.reload()
  await countedReload
  await owner.getByRole('link', { name: 'Overview', exact: true }).click()
  await owner.getByRole('button', { name: 'Refresh', exact: true }).click()
  await expect(owner.locator('.stat').filter({ hasText: 'Page views' }).locator('strong')).toHaveText('3')
  await expect(owner.locator('.stat').filter({ hasText: 'Distinct browser visits' }).locator('strong')).toHaveText('2')
  assert.deepEqual((await stats(owner)).pages, [{ path: '/contact-us', views: 3 }])

  await freshVisitor.getByRole('button', { name: /get started/i }).click()
  const enquiry = {
    firstname: 'Release', lastname: 'Check', Company: 'Example Studio', lead_location: 'Mumbai',
    hs_calculated_phone_number: '1234567890', email: 'release@example.test',
    write_a_short_brief_description: 'Enquiry from the extracted website.',
  }
  for (const [field, value] of Object.entries(enquiry)) await freshVisitor.locator(`input[name="${field}"]`).fill(value)
  await freshVisitor.getByRole('button', { name: 'Submit', exact: true }).click()
  await expect(freshVisitor.getByText(/submission has been received/i)).toBeVisible()
  await owner.getByRole('link', { name: /^Inbox/ }).click()
  await owner.getByRole('button', { name: /Release Check/ }).click()
  await expect(owner.getByRole('dialog')).toContainText('Enquiry from the extracted website.')
  await expect(owner.getByRole('dialog')).toContainText('Email forwarding is turned off.')
  await owner.getByRole('button', { name: 'Close', exact: true }).click()

  await owner.getByRole('link', { name: 'Text & Links', exact: true }).click()
  const search = owner.getByPlaceholder('Search content…')
  await search.fill('Contact heading · first words')
  await owner.getByRole('button', { name: 'Edit Contact heading · first words' }).click()
  await owner.getByLabel('Text', { exact: true }).fill('Your release starts here')
  await owner.getByRole('button', { name: 'Publish' }).click()
  await expect(owner.getByRole('status')).toContainText('Text published')
  await search.fill('Get started destination')
  await owner.getByRole('button', { name: 'Edit Get started destination', exact: true }).click()
  await owner.getByLabel('Link destination').fill('/work')
  await owner.getByRole('button', { name: 'Publish' }).click()
  await expect(owner.getByRole('status')).toContainText('Link published')

  await stopServer()
  const restarted = await startServer()
  await signIn(owner, restarted)
  await visitor.goto(restarted + '/contact-us')
  assert.equal(await checkArtwork(visitor, /^\/api\/site\/asset\//, second), replacement)
  await expect(visitor.locator('main h1')).toContainText('Your release starts here')
  await expect(visitor.getByRole('link', { name: /get started/i })).toHaveAttribute('href', '/work')
  assert.equal((await stats(owner, restarted)).views, 3)

  await chooseImage(owner)
  await owner.getByRole('button', { name: 'Replace Contact page artwork' }).click()
  await owner.getByRole('button', { name: 'Restore original' }).click()
  await expect(owner.getByRole('status')).toContainText('Original restored.')
  await visitor.reload()
  await checkArtwork(visitor, /contact-image/)
  console.log('Both extracted ZIPs passed. Tested image uploads and restore, delayed settings, a fresh visitor, text and link publishing, consented page views, inbox capture, and server restart.')
} finally {
  await browser?.close()
  await stopServer()
  await rm(handoff, { recursive: true, force: true })
}
