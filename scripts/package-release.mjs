import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(root, 'release')
const temp = mkdtempSync(join(tmpdir(), 'bombay-release-'))
const build = join(temp, 'build')
const website = join(temp, 'website')
const studio = join(temp, 'studio')

const siteGuide = `# Bombay Bug website

This archive contains the public website. Extract it into the same empty folder as Bombay-Bug-Dashboard.zip. Keep the folder structure and allow both archives to merge into one dist folder.

Open START-HERE.md from the dashboard archive for setup and publishing instructions.
`

const studioGuide = `# Bombay Bug handoff

## Run the website and dashboard

1. Extract Bombay-Bug-Website.zip and Bombay-Bug-Dashboard.zip into the same empty folder. Merge their dist folders if prompted.
2. Install Node.js 22.13 or newer. From the extracted folder, copy .env.example to .env and set STUDIO_PASSWORD to a password of your choice.
3. Run \`npm start\` in that folder. The archives include the built apps and the server has no dependencies to install.
4. Open [the site](http://localhost:4173/) and [Site Studio](http://localhost:4173/dashboard/). Sign in with the password you set.

## Edit the public site

Go to **Images**, search for the artwork or filter by page, choose **Replace image**, select a file, then click **Publish**. Studio stores the upload on the server. Open or refresh the public page from the same site address to see the replacement. **Restore original** brings back the default. Artwork used in multiple places can share one image slot.

In **Text & Links**, filter by page or search for a headline, paragraph, navigation label, or link destination. Choose **Edit**, change the value, and click **Publish**. Choose **Restore original** to return to the shipped copy or destination.

## Publish online

Upload the extracted folder to a host that runs Node.js and start it with \`npm start\`. Serve the website and dashboard together on a single HTTPS domain. Use \`HOST=0.0.0.0\` when your host requires an external bind, and use the host's assigned \`PORT\`. Keep the public Host header if proxying requests.

Set \`STUDIO_DATA_DIR\` to a persistent disk or volume. The SQLite database keeps uploaded images, published settings, traffic and enquiries. Keep that directory across deployments and back it up. The local default is \`.studio-data/\`.

## Read traffic and enquiries

**Overview** starts counting actual page views from browsers that accept analytics. Click **Refresh** to fetch the latest totals. Reports cover 7 or 30 days in India Standard Time. This handoff starts with an empty database.

**Inbox** stores new website enquiries. Set \`WEB3FORMS_ACCESS_KEY\` in your environment if you also want email forwarding to your mailbox. With the example configuration, messages stay in Studio until forwarding is enabled.
`

function copy(source, destination) {
  mkdirSync(dirname(destination), { recursive: true })
  cpSync(source, destination, { recursive: true, force: true })
}

function bundleFiles(manifest, entry) {
  const result = new Set()
  const visited = new Set()
  function collect(key) {
    if (visited.has(key)) return
    visited.add(key)
    const item = manifest[key]
    if (!item) throw new Error(`Build manifest entry missing for ${key}`)
    for (const file of [item.file, ...(item.css ?? []), ...(item.assets ?? [])]) result.add(file)
    for (const dependency of [...(item.imports ?? []), ...(item.dynamicImports ?? [])]) collect(dependency)
  }
  collect(entry)
  return result
}

try {
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', build, '--manifest', '--emptyOutDir'], {
    cwd: root,
    stdio: 'inherit',
  })
  const manifest = JSON.parse(readFileSync(join(build, '.vite', 'manifest.json'), 'utf8'))
  const publicFiles = bundleFiles(manifest, 'index.html')
  const studioFiles = bundleFiles(manifest, 'dashboard/index.html')
  copy(build, join(website, 'dist'))
  for (const path of ['.vite', 'dashboard', ...[...studioFiles].filter(file => !publicFiles.has(file))]) {
    rmSync(join(website, 'dist', path), { recursive: true, force: true })
  }
  for (const path of [...studioFiles, 'dashboard/index.html']) copy(join(build, path), join(studio, 'dist', path))
  copy(join(root, 'server'), join(studio, 'server'))
  const siteSource = 'bombay-bug-react/src'
  copy(join(root, siteSource, 'data'), join(studio, siteSource, 'data'))
  for (const file of ['backgrounds.js', 'catalog.js', 'contact.js', 'content.js', 'fonts.js', 'mediaKey.js', 'pageMedia.js', 'projects.js']) {
    const path = join(siteSource, 'studio', file)
    copy(join(root, path), join(studio, path))
  }
  writeFileSync(join(website, 'WEBSITE-README.md'), siteGuide)
  writeFileSync(join(studio, 'START-HERE.md'), studioGuide)
  writeFileSync(join(studio, '.env.example'), 'STUDIO_PASSWORD=\nWEB3FORMS_ACCESS_KEY=\n# HOST=0.0.0.0\n# PORT=4173\n# STUDIO_DATA_DIR=/path/to/persistent/storage\n')
  writeFileSync(join(studio, 'launch.js'), "process.env.WEB3FORMS_ACCESS_KEY ??= ''\nawait import('./server/start.js')\n")
  writeFileSync(join(studio, 'package.json'), JSON.stringify({
    name: 'bombay-bug-release',
    private: true,
    type: 'module',
    engines: { node: '>=22.13.0' },
    scripts: { start: 'node --env-file-if-exists=.env launch.js' },
  }, null, 2) + '\n')

  mkdirSync(output, { recursive: true })
  for (const [name, directory] of [['Website', website], ['Dashboard', studio]]) {
    const filename = `Bombay-Bug-${name}.zip`
    const archive = join(temp, filename)
    execFileSync('zip', ['-q', '-r', '-X', archive, '.', '-x', '*/.DS_Store', '.DS_Store'], { cwd: directory })
    copy(archive, join(output, filename))
    console.log(join(output, filename))
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
