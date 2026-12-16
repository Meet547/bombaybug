import { expect } from '@playwright/test'

export async function openPublic(page, path, { consent = 'reject' } = {}) {
  if (consent === 'reject') {
    await page.addInitScript(() => localStorage.setItem('bb_cookie_consent_v1', JSON.stringify({ analytics: false })))
  }
  await page.goto(path)
  await expect(page.locator('.app-root')).not.toHaveAttribute('inert', '')
  await expect(page.locator('main h1')).toBeVisible()
}

export async function signIn(page) {
  await page.goto('/dashboard/')
  await page.getByLabel('Password').fill(process.env.TEST_STUDIO_PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
}

export function consentValue(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('bb_cookie_consent_v1')))
}

export const imagePath = 'bombay-bug-react/public/images/about-values/stay-curious.webp'
export const fontPath = 'bombay-bug-react/public/wf/fonts/62de39ed63a8784fc7acfacc_Aeonik-Regular.woff2'
