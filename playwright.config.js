import { defineConfig } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const password = process.env.TEST_STUDIO_PASSWORD ??= '777777'
const browserName = process.env.TEST_BROWSER || 'chromium'
const baseURL = `http://127.0.0.1:${process.env.TEST_PORT || 4517}`

export default defineConfig({
  testDir: './tests',
  workers: 1,
  outputDir: `test-results/${browserName}`,
  use: {
    baseURL,
    browserName,
    reducedMotion: 'reduce',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'node tests/support/server.mjs',
    env: { STUDIO_PASSWORD: password },
    url: baseURL,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
  },
})
