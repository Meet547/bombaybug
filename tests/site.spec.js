import { expect, test } from '@playwright/test'
import { WORK_PROJECTS } from '../bombay-bug-react/src/data/workData.js'
import { openPublic, consentValue } from './support/helpers.js'

const publicRoutes = {
  '/': /Shaping the.*\.Vibe/s, '/about': /You’ll feel it/, '/work': /bringing bold ideas/i,
  '/branding': /be the brand/i, '/tech': /digital experiences/i, '/automation': /automat/i,
  '/marketing': /market|attention|growth/i, '/contact-us': /excited/i, '/privacy-terms': /privacy/i,
  '/404-check': /404|lost|gone|wrong|page/i,
}

for (const width of [1440, 390]) {
  test(`all public pages render and their images load at ${width}px`, async ({ page }) => {
    test.setTimeout(80_000)
    await page.setViewportSize({ width, height: 900 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const [path, heading] of Object.entries(publicRoutes)) {
      await test.step(path, async () => {
        await openPublic(page, path)
        await expect(page.locator('main h1')).toHaveText(heading)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        const failures = await page.evaluate(async () => {
          const images = [...document.images].filter(image => image.getAttribute('src'))
          for (const image of images) image.loading = 'eager'
          return (await Promise.all(images.map(async image => {
            try { await image.decode(); return null } catch { return image.currentSrc || image.src }
          }))).filter(Boolean)
        })
        expect(failures).toEqual([])
      })
    }
    expect(errors).toEqual([])
  })
}

test.describe('public page motion', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1920, height: 1080 } })

  const heroReveals = {
    '/about': '#bb-about-title',
    '/contact-us': '.chl-wrap',
    '/branding': '.wsc-wrap',
  }

  for (const [path, hero] of Object.entries(heroReveals)) {
    test(`${path} hero starts its reveal after the loader clears`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      const opacity = await page.locator(hero).evaluate(async element => {
        while (element.closest('.app-root').inert) {
          await new Promise(resolve => requestAnimationFrame(resolve))
        }
        return Number(getComputedStyle(element).opacity)
      })
      expect(opacity).toBeLessThan(0.9)
      await expect(page.locator(hero)).toHaveCSS('opacity', '1')
    })
  }

  test('About collage heading reveals and stays centered while scrolling and resizing', async ({ page }) => {
    await openPublic(page, '/about')
    const collage = page.locator('.bb-about-collage-inner')
    const heading = collage.getByRole('heading', { name: 'Ideas that move culture.' })
    await expect(heading).toHaveCSS('opacity', '0')
    await collage.evaluate(element => scrollBy(0, element.getBoundingClientRect().top - innerHeight * 0.75))
    await expect(heading).toHaveCSS('opacity', '1')

    for (const viewport of [{ width: 1920, height: 1080 }, { width: 2160, height: 1200 }]) {
      await page.setViewportSize(viewport)
      for (const offset of [0, 200]) {
        await collage.evaluate((element, distance) => scrollBy(0, element.getBoundingClientRect().top + distance), offset)
        await expect.poll(() => heading.evaluate(element => {
          const { top, height } = element.getBoundingClientRect()
          return Math.abs(top + height / 2 - innerHeight / 2)
        })).toBeLessThan(2)
      }
    }

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('#bb-values-title')).toHaveCSS('opacity', '1')
  })
})

test('desktop navigation, service links, legacy redirects and 404 recovery', async ({ page }) => {
  await openPublic(page, '/')
  const header = page.locator('.website-header-section')
  await header.getByText('services', { exact: true }).first().click()
  const dropdown = header.locator('.dropdown-submenu')
  await expect(dropdown.getByRole('link')).toHaveCount(4)
  await dropdown.getByRole('link', { name: /technology|tech/i }).click()
  await expect(page).toHaveURL(/\/tech$/)
  await expect(page.locator('.all-services-link')).toHaveCount(3)
  await page.locator('.all-services-link').filter({ hasText: /branding/i }).click()
  await expect(page).toHaveURL(/\/branding$/)
  await page.goto('/contact-us.html')
  await expect(page).toHaveURL(/\/contact-us$/)
  await openPublic(page, '/404-check')
  await page.locator('main a[href="/"]').click()
  await expect(page.locator('main h1')).toContainText('Shaping the')
})

test('mobile menu and nested service navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openPublic(page, '/about')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute('aria-expanded', 'true')
  const menu = page.locator('.mobilemenu')
  await menu.getByText('services', { exact: true }).click()
  await menu.getByText('automations', { exact: true }).click()
  await expect(page).toHaveURL(/\/automation$/)
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible()
})

test('home work shortcut and case study controls', async ({ page }) => {
  await openPublic(page, '/')
  await page.getByRole('link', { name: /see the work/i }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400)
  const featured = page.locator('.bb-work-showcase__project').first()
  await featured.focus()
  await featured.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(featured).toBeFocused()
  await page.getByRole('link', { name: 'See all projects' }).click()
  await expect(page).toHaveURL(/\/work$/)
  await expect(page.locator('.work-post-item')).toHaveCount(WORK_PROJECTS.length)
  const first = page.locator('.work-post-media').first()
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toContainText(WORK_PROJECTS[0].title)
  const close = page.getByRole('button', { name: 'Close project details' })
  await expect(close).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByText(/start something similar/i)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(first).toBeFocused()
  await page.locator('.work-post-title-link').first().click()
  await page.getByText(/start something similar/i).click()
  await expect(page.locator('#project-brief-drawer')).toHaveAttribute('aria-hidden', 'false')
  await expect(page.getByRole('dialog', { name: 'Project brief form' })).toBeVisible()
  await page.getByRole('button', { name: 'Close project brief form' }).click()
  await expect(page.locator('#project-brief-drawer')).toHaveAttribute('aria-hidden', 'true')
})

test('industry and service filtering, deep links and empty results', async ({ page }) => {
  await openPublic(page, '/work')
  await page.getByRole('button', { name: 'Industry' }).click()
  await page.getByRole('button', { name: 'Renewable Energy', exact: true }).click()
  await expect(page).toHaveURL(/industry=Renewable\+Energy/)
  await expect(page.locator('.work-post-item')).toHaveCount(WORK_PROJECTS.filter(project => project.industry === 'Renewable Energy').length)
  await page.getByRole('button', { name: 'Service', exact: true }).click()
  await page.locator('.website-work-cat').getByRole('button', { name: 'Strategy', exact: true }).click()
  await expect(page).toHaveURL(/service=Strategy/)
  await expect(page.locator('.work-post-item')).toHaveCount(WORK_PROJECTS.filter(project => project.industry === 'Renewable Energy' && project.categories.includes('Strategy')).length)
  await page.getByRole('button', { name: /clear/i }).click()
  await expect(page.locator('.work-post-item')).toHaveCount(WORK_PROJECTS.length)
  await openPublic(page, '/work?industry=Unknown')
  await expect(page.getByText('No projects match that exact combination yet.')).toBeVisible()
  await page.getByRole('button', { name: /show all/i }).click()
  await expect(page).toHaveURL(/\/work$/)
})

test('FAQ accordion and About contact link', async ({ page }) => {
  await openPublic(page, '/about')
  const questions = page.locator('.bb-about-faq-item button')
  await expect(questions).toHaveCount(5)
  await expect(page.locator('.bb-about-faq-item button[aria-expanded="true"]')).toHaveCount(0)
  await questions.first().click()
  await expect(questions.first()).toHaveAttribute('aria-expanded', 'true')
  await questions.nth(1).click()
  await expect(questions.first()).toHaveAttribute('aria-expanded', 'false')
  await expect(questions.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await questions.nth(1).click()
  await expect(questions.nth(1)).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('link', { name: /get in touch/i }).click()
  await expect(page.locator('#project-brief-drawer')).toHaveAttribute('aria-hidden', 'false')
  await page.keyboard.press('Escape')
  await expect(page.locator('#project-brief-drawer')).toHaveAttribute('aria-hidden', 'true')
})

test('cookie preferences can be reopened and changed after rejection', async ({ page }) => {
  await openPublic(page, '/privacy-terms', { consent: 'unset' })
  await page.getByRole('button', { name: 'Reject', exact: true }).click()
  expect((await consentValue(page)).analytics).toBe(false)
  const settings = page.getByRole('button', { name: 'Cookie settings', exact: true })
  await settings.focus()
  await settings.press('Enter')
  await expect(page.getByRole('button', { name: 'Close Cookie Preference Manager' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(settings).toBeFocused()
  await settings.click()
  await expect(page.getByRole('checkbox', { name: /analytics/i })).not.toBeChecked()
  await page.getByRole('checkbox', { name: /analytics/i }).press('Space')
  const view = page.waitForResponse(response => response.url().endsWith('/api/site/view') && response.ok())
  await page.getByRole('button', { name: 'Save settings' }).click()
  await view
  expect(await consentValue(page)).toMatchObject({ analytics: true, marketing: false, personalization: false })
  await page.getByRole('button', { name: 'Cookie settings', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: /analytics/i })).toBeChecked()
})

test.describe('motion enabled', () => {
  test.use({ reducedMotion: 'no-preference' })

  for (const width of [1440, 390]) {
    test(`homepage services ticker, card sequence and approach motion at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await openPublic(page, '/')

      const marquee = page.locator('#what-we-do')
      const track = marquee.locator('.bb-text-marquee-track')
      await expect(marquee).toHaveCSS('background-color', 'rgb(4, 99, 83)')
      await expect(track).toHaveCSS('animation-duration', '50s')
      await expect(track.locator('.marq-dot').first()).toHaveCSS('top', '0px')
      const marqueePosition = await track.evaluate(element => getComputedStyle(element).transform)
      await expect.poll(() => track.evaluate(element => getComputedStyle(element).transform)).not.toBe(marqueePosition)

      const deck = page.locator('#horizontal-section')
      const spacer = deck.locator('..')
      await expect(spacer).toHaveClass(/pin-spacer/)
      const stops = [[0, 380], [1, 940], [2, 1500], [3, 1980], [1, 940]]
      for (const [cardIndex, distance] of stops) {
        const card = deck.locator('.web-what-we-do-main').nth(cardIndex)
        await expect.poll(async () => {
          await spacer.evaluate((element, offset) => {
            const delta = element.getBoundingClientRect().top + offset
            if (Math.abs(delta) > 1) window.scrollBy(0, delta)
          }, distance)
          return card.locator('.web-what-we-do-images').evaluate(element => {
            const section = element.closest('#horizontal-section')
            const pinned = Math.abs(section.getBoundingClientRect().top) < 2
            return pinned && !element.closest('.web-what-we-do-main').inert && Number(getComputedStyle(element).opacity) > 0.98
          })
        }).toBe(true)
      }

      const approach = page.locator('.our-approach-section')
      const scrollPastMidpoint = offset => approach.evaluate((element, distance) => {
        const { top, height } = element.getBoundingClientRect()
        window.scrollBy(0, top + height / 2 - innerHeight + distance)
      }, offset)
      await scrollPastMidpoint(-80)
      await expect(approach).not.toHaveClass(/in-view/)
      await scrollPastMidpoint(100)
      await expect(approach).toHaveCSS('background-color', 'rgb(4, 99, 83)')

      const row = approach.getByRole('button', { name: 'Strategy over shortcuts' })
      const icon = row.locator('.approach-inside-right')
      await expect.poll(() => approach.evaluate(element => {
        const distance = element.getBoundingClientRect().top + 30
        if (Math.abs(distance) > 2) window.scrollBy(0, distance)
        return Math.abs(distance)
      })).toBeLessThanOrEqual(2)
      await expect(approach.locator('.our-approach-right')).toHaveCSS('opacity', '1')
      await expect(icon).toHaveCSS('opacity', '0')
      const bounds = await row.boundingBox()
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
      await expect(icon).toHaveCSS('opacity', '1')
      await expect(row).toHaveCSS('color', 'rgb(4, 99, 83)')
      await row.focus()
      await row.press('Enter')
      await expect(page.getByRole('dialog', { name: 'Project brief form' })).toBeVisible()
      await page.keyboard.press('Escape')
      await scrollPastMidpoint(-100)
      await expect(approach).not.toHaveClass(/in-view/)
    })
  }

  test('service deliverable displays its artwork on hover', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openPublic(page, '/branding')
    const deliverable = page.locator('.ww-deliver-list-item-link').first()
    const preview = deliverable.locator('.ww-deliver-list-item-image')
    await deliverable.evaluate(element => window.scrollBy(0, element.getBoundingClientRect().top - 380))
    await expect(page.locator('.ww-deliver-lists')).toHaveCSS('opacity', '1')
    await expect(preview).toHaveCSS('opacity', '0')
    await deliverable.hover()
    await expect(preview).toBeVisible()
    await expect(preview).toHaveCSS('opacity', '1')
    await expect.poll(() => preview.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0)
  })

  test('preloader, ribbon keyboard interaction and every Rive thumbnail load', async ({ page }) => {
    test.setTimeout(90_000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error' && /rive|artboard|state machine/i.test(message.text())) errors.push(message.text())
    })
    await openPublic(page, '/')
    await expect(page.getByRole('status', { name: 'Loading Bombay Bug' })).toHaveCount(0)
    const button = page.getByRole('button', { name: 'Press and hold to move the ribbon' })
    await button.focus()
    await page.keyboard.down('Space')
    await expect(button).toHaveClass(/is-holding/)
    await page.keyboard.up('Space')
    await expect(button).not.toHaveClass(/is-holding/)

    await openPublic(page, '/work')
    const work = page.locator('.work-post-item')
    const first = work.first().locator('.work-post-media')
    await first.scrollIntoViewIfNeeded()
    await expect(work.first()).toHaveCSS('opacity', '1')
    await first.hover()
    await expect(first.locator('.rive')).toHaveAttribute('data-ready', 'true')
    await page.mouse.move(0, 0)

    for (const [index, project] of WORK_PROJECTS.entries()) {
      if (!project.rive) continue
      await test.step(project.title, async () => {
        const preview = work.nth(index).locator('.work-post-media')
        await preview.focus()
        await expect(preview.locator('.rive')).toHaveAttribute('data-ready', 'true')
        expect(await preview.locator('canvas').evaluate(canvas => canvas.width)).toBeGreaterThan(300)
      })
    }
    expect(errors).toEqual([])
  })
})
