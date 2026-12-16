import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createSiteServer } from '../../server/site.js'

const folder = mkdtempSync(join(tmpdir(), 'bombay-bug-test-'))
process.env.STUDIO_DATA_DIR = folder
// Use an isolated server and intercept delivery before any network request.
const server = createSiteServer({ deliver: async (_url, { body }) => {
  const { replyto } = JSON.parse(body)
  if (!replyto?.endsWith('@example.test')) throw new Error('Use an example.test address in browser tests.')
  return replyto === 'forwarding-failure@example.test'
    ? Response.json({ success: false }, { status: 503 })
    : Response.json({ success: true })
} })
server.listen(Number(process.env.TEST_PORT || 4517), '127.0.0.1')
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
  server.close(() => {
    rmSync(folder, { recursive: true, force: true })
    process.exit(0)
  })
})
