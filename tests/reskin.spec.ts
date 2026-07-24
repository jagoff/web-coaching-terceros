import { test, expect } from '@playwright/test'

test('h1 usa Fraunces y el body usa Geist', async ({ page }) => {
  await page.goto('/')
  const h1 = page.locator('h1').first()
  await expect(h1).toBeVisible()
  const headingFont = await h1.evaluate(el => getComputedStyle(el).fontFamily)
  expect(headingFont.toLowerCase()).toContain('fraunces')
  const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(bodyFont.toLowerCase()).toContain('geist')
})
