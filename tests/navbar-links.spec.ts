import { test, expect } from '@playwright/test'

// Regression: nav items used to link to subpages that start with the same hero
// as the homepage, so clicking looked like nothing happened.
const ITEMS = [
  { es: 'Sobre mí', en: 'About', id: 'sobre-mi' },
  { es: 'Servicios', en: 'Services', id: 'servicios' },
  { es: 'Testimonios', en: 'Testimonials', id: 'testimonios' },
]

test.use({ viewport: { width: 1440, height: 900 } })

for (const item of ITEMS) {
  test(`"${item.es}" scrolls the homepage to #${item.id}`, async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    await page.locator('.navbar button.nav-link', { hasText: item.es }).click()

    await expect
      .poll(() => page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().top, item.id))
      .toBeLessThan(200)
    expect(new URL(page.url()).pathname).toBe('/')
  })

  test(`"${item.es}" from a subpage lands on the section, not the hero`, async ({ page }) => {
    await page.goto('/precios')
    await page.waitForLoadState('networkidle')

    await page.locator('.navbar button.nav-link', { hasText: item.es }).click()
    await page.waitForLoadState('networkidle')

    await expect
      .poll(() => page.evaluate((id) => document.getElementById(id)?.getBoundingClientRect().top ?? 9999, item.id))
      .toBeLessThan(200)
  })

  test(`English "${item.en}" stays on the English site`, async ({ page }) => {
    await page.goto('/en')
    await page.waitForLoadState('networkidle')

    await page.locator('.navbar button.nav-link', { hasText: item.en }).click()

    await expect
      .poll(() => page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().top, item.id))
      .toBeLessThan(200)
    expect(new URL(page.url()).pathname).toMatch(/^\/en/)
  })
}
