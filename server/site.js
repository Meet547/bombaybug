import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { createStudio } from './studio.js'

const root = resolve('dist')
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.gif': 'image/gif', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.riv': 'application/octet-stream',
  '.wasm': 'application/wasm', '.mp4': 'video/mp4',
}

function serveSite(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405).end()
    return
  }
  let pathname
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (pathname.includes('\0')) throw new Error('Invalid path')
  } catch {
    res.writeHead(400).end()
    return
  }
  if (pathname === '/dashboard') {
    res.writeHead(302, { Location: '/dashboard/' }).end()
    return
  }
  const document = pathname === '/dashboard/' ? '/dashboard/index.html' : pathname
  let file = resolve(root, '.' + document)
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(404).end()
    return
  }
  let info = statSync(file, { throwIfNoEntry: false })
  if (!info?.isFile() && (!extname(pathname) || pathname.endsWith('.html') && !pathname.startsWith('/dashboard/'))) {
    file = resolve(root, 'index.html')
    info = statSync(file, { throwIfNoEntry: false })
  }
  if (!info?.isFile()) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, {
    'Content-Type': types[extname(file)] || 'application/octet-stream',
    'Content-Length': info.size,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  })
  if (req.method === 'HEAD') res.end()
  else createReadStream(file).on('error', () => res.destroy()).pipe(res)
}

export function createSiteServer(options) {
  if (!['index.html', 'dashboard/index.html'].every(file => existsSync(resolve(root, file)))) {
    throw new Error('The website or dashboard build is missing. Extract both ZIPs into this folder or build the project.')
  }
  const studio = createStudio(options)
  return createServer((req, res) => studio(req, res, () => serveSite(req, res)))
}
