import { createSiteServer } from './site.js'

const port = Number(process.env.PORT || 4173)
const server = createSiteServer()
server.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log(`Bombay Bug is listening on port ${server.address().port}`)
})
