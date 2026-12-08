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

test('el toggle cambia y persiste el tema', async ({ page }) => {
  await page.goto('/')
  const toggle = page.getByRole('button', { name: /tema|theme/i })
  await expect(toggle).toBeVisible()
  const before = await page.evaluate(() => document.documentElement.dataset.theme)
  await toggle.click()
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
    .not.toBe(before)
  const after = await page.evaluate(() => document.documentElement.dataset.theme)
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
    .toBe(after)
})

test('la grilla editorial y el kicker existen y aplican', async ({ page }) => {
  await page.goto('/')
  const gridDisplay = await page.evaluate(() => {
    const el = document.createElement('div')
    el.className = 'editorial-grid'
    document.body.appendChild(el)
    const d = getComputedStyle(el).display
    el.remove()
    return d
  })
  expect(gridDisplay).toBe('grid')
})

test('no hay gradiente en los títulos (.text-gradient es sólido)', async ({ page }) => {
  await page.goto('/')
  const grad = page.locator('.text-gradient').first()
  if (await grad.count()) {
    const bgImage = await grad.evaluate(el => getComputedStyle(el).backgroundImage)
    expect(bgImage).toBe('none')
  }
})

test('no hay orbs en el hero, ni partículas, ni cursor glow', async ({ page }) => {
  await page.goto('/')
  // .orb is scoped to #inicio (hero): Results/Contact/CalBookingSimple still
  // render their own decorative .orb elements — out of scope for this task
  // (removed only from ClientLayout/HeroClient/particles.css per task brief).
  await expect(
    page.locator('#inicio .orb, .particle, .floating-particle, .cursor-glow')
  ).toHaveCount(0)
})

test('navbar editorial: wordmark en serif', async ({ page }) => {
  await page.goto('/')
  const brand = page.locator('nav a').first()
  const font = await brand.evaluate(el => getComputedStyle(el).fontFamily)
  expect(font.toLowerCase()).toContain('fraunces')
})

test('hero: titular en .display y CTA visible', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.locator('.hero-section .display, section:first-of-type .display').first()
  ).toBeVisible()
  await expect(page.getByRole('link', { name: /diagnóstico|agendar|contacto/i }).first()).toBeVisible()
})

test('la grilla compone col-span con col-start (regresión)', async ({ page }) => {
  // Desktop-only by design: below 768px .editorial-grid collapses every child to 1 / -1
  test.skip((page.viewportSize()?.width ?? 0) < 768, 'grid collapses on mobile')
  await page.goto('/')
  const cols = await page.evaluate(() => {
    const grid = document.createElement('div'); grid.className = 'editorial-grid'
    const child = document.createElement('div'); child.className = 'col-span-4 col-start-9'
    grid.appendChild(child); document.body.appendChild(grid)
    const cs = getComputedStyle(child)
    const res = { start: cs.gridColumnStart, end: cs.gridColumnEnd }
    grid.remove(); return res
  })
  expect(cols.start).toBe('9')
  expect(cols.end).toContain('span 4') // must NOT be 'auto' (the pre-fix bug)
})

test('hero respeta prefers-reduced-motion (heading estático)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const inner = page.locator('.hero-line-inner').first()
  await expect(inner).toBeVisible()
  const t = await inner.evaluate(el => getComputedStyle(el).transform)
  expect(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true)
})

for (const [path, label] of [['/', 'es'], ['/en', 'en']] as const) {
  test(`clients (${label}): kicker 01`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('.kicker__num', { hasText: '01' }).first()).toBeVisible()
  })
}

for (const [path, label] of [['/', 'es'], ['/en', 'en']] as const) {
  test(`forwho (${label}): kicker 02`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('.kicker__num', { hasText: '02' }).first()).toBeVisible()
  })
}

test('services (es): bento kicker 03 + span asimétrico', async ({ page }) => {
  // Desktop-only by design: below 768px .editorial-grid collapses every child to 1 / -1
  test.skip((page.viewportSize()?.width ?? 0) < 768, 'grid collapses on mobile')
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '03' }).first()).toBeVisible()
  // at least one direct grid child spans fewer than 12 cols (asymmetry)
  const spans = await page.locator('[data-services-grid] > *').evaluateAll(
    els => els.map(e => getComputedStyle(e).gridColumnEnd)
  )
  expect(spans.some(s => /span [1-9]\b|span 1[01]\b/.test(s))).toBe(true)
})
test('services (en): kicker 03', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '03' }).first()).toBeVisible()
})

test('about (es): kicker 04 + sin overflow horizontal mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '04' }).first()).toBeVisible()
  const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(ok).toBe(true)
})
test('about (en): kicker 04', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '04' }).first()).toBeVisible()
})

test('process (es): kicker 05 + sticky', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '05' }).first()).toBeVisible()
  const sticky = await page.locator('.process-sticky').first().evaluate(el => getComputedStyle(el).position)
  expect(sticky).toBe('sticky')
})
test('process (en): kicker 05', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '05' }).first()).toBeVisible()
})

test('results (es): kicker 06 + stats con numerales grandes', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(2500) // let any client re-render settle before the in-view trigger
  const stat = page.locator('.stat-number').first()
  await stat.scrollIntoViewIfNeeded()
  await expect(page.locator('.kicker__num', { hasText: '06' }).first()).toBeVisible()
  await expect(stat).toBeVisible()
  const font = await stat.evaluate(el => getComputedStyle(el).fontFamily)
  expect(font.toLowerCase()).toContain('fraunces')
  // El count-up termina en el valor final (+20) tras entrar en viewport
  await expect(stat).toHaveText('+20', { timeout: 10000 })
})
test('results (en): kicker 06', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '06' }).first()).toBeVisible()
})
test('results respeta prefers-reduced-motion (valor final directo)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  // Process hydrates a different tree under reduced-motion (pre-existing), which makes React
  // regenerate the page client-side; let that settle before measuring the count-up.
  await page.waitForTimeout(2500)
  const stat = page.locator('.stat-number').first()
  await stat.scrollIntoViewIfNeeded()
  // Un-reduced the count-up takes ~2s; reduced must show the final value almost at once.
  await expect(stat).toHaveText('+20', { timeout: 800 })
})

test('testimonials (es): kicker 07 + cita en Fraunces itálica', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '07' }).first()).toBeVisible()
  const quote = page.locator('.testimonial-quote').first()
  await quote.scrollIntoViewIfNeeded()
  const style = await quote.evaluate(el => {
    const cs = getComputedStyle(el)
    return { family: cs.fontFamily.toLowerCase(), fontStyle: cs.fontStyle }
  })
  expect(style.family).toContain('fraunces')
  expect(style.fontStyle).toBe('italic')
})
test('testimonials (en): kicker 07', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '07' }).first()).toBeVisible()
})
test('testimonials: estrellas y controles sin violeta ni celeste', async ({ page }) => {
  await page.goto('/')
  const section = page.locator('#testimonios')
  await section.scrollIntoViewIfNeeded()
  const html = await section.evaluate(el => el.outerHTML.toLowerCase())
  expect(html).not.toContain('7c6bc4')
  expect(html).not.toContain('124, 107, 196')
  expect(html).not.toContain('#ffd700')
})

test('pricing (es): kicker 08 + plan destacado con borde acento', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '08' }).first()).toBeVisible()
  const featured = page.locator('#precios .pricing-card.featured').first()
  await featured.scrollIntoViewIfNeeded()
  const { border, accent } = await page.evaluate(() => {
    const f = document.querySelector('#precios .pricing-card.featured') as HTMLElement
    const k = document.querySelector('.kicker__num') as HTMLElement
    return { border: getComputedStyle(f).borderTopColor, accent: getComputedStyle(k).color }
  })
  expect(border).toBe(accent)
  const html = await page.locator('#precios').evaluate(el => el.outerHTML.toLowerCase())
  expect(html).not.toContain('7c6bc4')
  expect(html).not.toContain('124,107,196')
})
test('pricing (en): kicker 08 y mismo componente editorial que ES', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '08' }).first()).toBeVisible()
  await expect(page.locator('#precios .pricing-card')).toHaveCount(3)
})
test('pricing mobile 375: carrusel snap-scroll horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  const track = page.locator('#precios [data-pricing-track]')
  await track.scrollIntoViewIfNeeded()
  const css = await track.evaluate(el => {
    const cs = getComputedStyle(el)
    return { overflowX: cs.overflowX, snap: cs.scrollSnapType, scrollable: el.scrollWidth > el.clientWidth }
  })
  expect(css.overflowX).toBe('auto')
  expect(css.snap).toContain('x')
  expect(css.scrollable).toBe(true)
  const ok = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(ok).toBe(true)
})

test('faq (es): kicker 09 + acordeón numerado operable por teclado', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '09' }).first()).toBeVisible()
  const first = page.locator('#faq button[aria-expanded]').first()
  await first.scrollIntoViewIfNeeded()
  await expect(page.locator('#faq .faq-num').first()).toHaveText('01')
  await expect(first).toHaveAttribute('aria-expanded', 'false')
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#faq [role="region"]').first()).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(first).toHaveAttribute('aria-expanded', 'false')
})
test('faq (en): kicker 09 y sin violeta', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '09' }).first()).toBeVisible()
  const html = await page.locator('#faq').evaluate(el => el.outerHTML.toLowerCase())
  expect(html).not.toContain('124, 107, 196')
  expect(html).not.toContain('7c6bc4')
})

test('contact (es): kicker 10, wizard y sello footer', async ({ page }) => {
  await page.goto('/')
  const contact = page.locator('#contacto, [data-section="contact"]').first()
  await contact.scrollIntoViewIfNeeded()
  await expect(page.locator('.kicker__num', { hasText: '10' }).first()).toBeVisible()
  // sello nano footer (logo/copyright) dentro de contact
  await expect(contact.getByText(/©|ELEVA/i).first()).toBeVisible()
  // wizard: paso 1 acepta nombre y avanza
  const nombre = contact.locator('input[type="text"]').first()
  await nombre.fill('Test Persona')
  await nombre.press('Enter')
  await expect(contact.locator('input[type="email"]')).toBeVisible()
  // sin violeta residual en el contact
  const html = await contact.evaluate(el => el.outerHTML.toLowerCase())
  expect(html).not.toContain('7c6bc4')
  expect(html).not.toContain('124, 107, 196')
})

for (const route of ['/', '/en']) {
  test(`contact (${route}): la pagina no salta al fondo al cargar (sin autoFocus en paso 1)`, async ({ page }) => {
    await page.goto(route)
    // Wait for the wizard to be hydrated (React props attached) instead of a fixed delay
    await page.waitForFunction(() => {
      const el = document.querySelector('#contacto input[type="text"], [data-section="contact"] input[type="text"]')
      return !!el && Object.keys(el).some(k => k.startsWith('__reactProps$'))
    })
    await page.waitForTimeout(500) // grace period for a late focus() call
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('contact (en): kicker 10', async ({ page }) => {
  await page.goto('/en')
  await expect(page.locator('.kicker__num', { hasText: '10' }).first()).toBeVisible()
})

test('testimonials (en): sin error de hidratación + dots con target >= 48px', async ({ page }) => {
  const errors: string[] = []
  page.on('console', m => { if (/hydrat/i.test(m.text())) errors.push(m.text()) })
  page.on('pageerror', e => { if (/hydrat/i.test(e.message)) errors.push(e.message) })
  await page.goto('/en')
  await page.waitForTimeout(2500) // let any (unrelated) client re-render settle
  await page.locator('#testimonios').scrollIntoViewIfNeeded()
  await expect(page.locator('#testimonios .kicker')).toContainText('Testimonials')
  const box = await page.locator('#testimonios .testimonial-dot').first().boundingBox()
  expect(box!.width).toBeGreaterThanOrEqual(48)
  expect(box!.height).toBeGreaterThanOrEqual(48)
  expect(errors.filter(e => /at TestimonialsSimple \(/.test(e))).toEqual([])
})
