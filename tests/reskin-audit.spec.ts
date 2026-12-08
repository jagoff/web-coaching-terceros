import { test, expect, type Page } from '@playwright/test'

const routes = ['/', '/en', '/servicios', '/sobre-mi', '/precios', '/faq', '/testimonios', '/casos-de-estudio', '/madurez-empresarial']
const HYDRATION_RE = /hydrat|did not match|server rendered/i

/** Waits until React attached its props to a DOM node (i.e. hydration finished). */
async function waitForHydration(page: Page) {
  await page.waitForFunction(() => {
    const el = document.querySelector('nav button, nav a')
    return !!el && Object.keys(el).some(k => k.startsWith('__reactProps$'))
  })
}

/** Waits until the contact form (home pages) is hydrated and interactive. */
async function waitForContactForm(page: Page) {
  const input = page.locator('#contacto input[type="text"], [data-section="contact"] input[type="text"]').first()
  await input.waitFor({ state: 'attached' })
  await page.waitForFunction(() => {
    const el = document.querySelector('#contacto input[type="text"], [data-section="contact"] input[type="text"]')
    return !!el && Object.keys(el).some(k => k.startsWith('__reactProps$'))
  })
}

for (const route of routes) {
  test(`sin overflow horizontal ni kit viejo: ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    await page.goto(route)
    const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    expect(noOverflow, 'overflow horizontal').toBe(true)
    // sin gradientes en títulos
    const grads = await page.locator('.text-gradient').evaluateAll(
      els => els.filter(e => getComputedStyle(e).backgroundImage !== 'none').length
    )
    expect(grads, '.text-gradient con gradiente').toBe(0)
  })

  test(`sin errores de hidratación: ${route}`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', m => {
      if (m.type() === 'error' && HYDRATION_RE.test(m.text())) errors.push(m.text().slice(0, 300))
    })
    page.on('pageerror', e => {
      if (HYDRATION_RE.test(e.message)) errors.push(e.message.slice(0, 300))
    })
    await page.goto(route)
    await waitForHydration(page)
    if (route === '/' || route === '/en') await waitForContactForm(page)
    await page.waitForTimeout(1500)
    expect(errors).toEqual([])
  })
}

test('fuentes: sin Inter ni Space Grotesk en <head>', async ({ page }) => {
  await page.goto('/')
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('link, style')].map(n => n.textContent + (n as HTMLLinkElement).href).join(' ')
  )
  expect(/space.?grotesk/i.test(links)).toBe(false)
  expect(/font-family:[^;}]*\bInter\b|family=Inter\b|\bInter-/.test(links), 'Inter').toBe(false)
  const bodyFonts = await page.evaluate(() => getComputedStyle(document.body).fontFamily + getComputedStyle(document.querySelector('h1,h2') ?? document.body).fontFamily)
  expect(/\bInter\b|space grotesk/i.test(bodyFonts), bodyFonts).toBe(false)
})

for (const route of ['/', '/en']) {
  test(`cero violeta renderizado: ${route}`, async ({ page }) => {
    await page.goto(route)
    await waitForHydration(page)
    // Scroll through so lazy sections mount
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise(r => setTimeout(r, 40))
      }
      window.scrollTo(0, 0)
    })
    for (const theme of ['light', 'dark']) {
      await page.evaluate(t => { document.documentElement.dataset.theme = t }, theme)
      const offenders = await page.evaluate(() => {
        const props = [
          'color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderRightColor',
          'borderBottomColor', 'borderLeftColor', 'outlineColor', 'boxShadow', 'textShadow',
          'caretColor', 'fill', 'stroke',
        ] as const
        const bad: string[] = []
        for (const el of Array.from(document.querySelectorAll('body *'))) {
          const cs = getComputedStyle(el)
          for (const p of props) {
            if (/124,\s*107,\s*196/.test(cs[p])) {
              bad.push(`${el.tagName.toLowerCase()}.${(el as HTMLElement).className?.toString().slice(0, 40)} ${p}`)
            }
          }
        }
        return bad.slice(0, 10)
      })
      expect(offenders, `violeta en tema ${theme}`).toEqual([])
    }
  })

  test(`sin scroll al cargar tras hidratar: ${route}`, async ({ page }) => {
    await page.goto(route)
    await waitForHydration(page)
    await waitForContactForm(page)
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('contacto: link de Instagram con target táctil >= 48px', async ({ page }) => {
  await page.goto('/')
  const links = page.locator('#contacto a[href*="instagram"], [data-section="contact"] a[href*="instagram"]')
  const count = await links.count()
  expect(count).toBeGreaterThan(0)
  for (let i = 0; i < count; i++) {
    const l = links.nth(i)
    await l.scrollIntoViewIfNeeded()
    const box = await l.boundingBox()
    expect(box!.height, `instagram link #${i} height`).toBeGreaterThanOrEqual(48)
    expect(box!.width, `instagram link #${i} width`).toBeGreaterThanOrEqual(48)
  }
})

test('contacto: puntos de progreso inactivos usan token de tema (no gray-600)', async ({ page }) => {
  const { readFileSync } = await import('node:fs')
  const src = readFileSync('components/sections/Contact/ContactSidebar.tsx', 'utf8')
  expect(src).not.toMatch(/bg-gray-600/)
})

test('a11y teclado: Tab recorre navbar, toggle y CTA con foco visible (ambos temas)', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'navegación por teclado se verifica en desktop')
  // Safari/WebKit en macOS solo enfoca botones con Option+Tab (preferencia del navegador)
  const tabKey = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const theme of ['light', 'dark']) {
    await page.goto('/') // fresh load resets the sequential focus starting point
    await waitForHydration(page)
    await page.evaluate(t => { document.documentElement.dataset.theme = t }, theme)
    const seen = new Set<string>()
    const lacking: string[] = []
    let sawToggle = false
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press(tabKey)
      await page.waitForTimeout(350) // let outline transitions settle
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return null
        const cs = getComputedStyle(el)
        const outlined = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== 'rgba(0, 0, 0, 0)'
        const shadowed = cs.boxShadow !== 'none'
        return {
          id: `${el.tagName.toLowerCase()}:${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || '').trim().slice(0, 30)}`,
          visible: outlined || shadowed,
          label: el.getAttribute('aria-label') || '',
        }
      })
      if (!info) continue
      seen.add(info.id)
      if (/tema|theme/i.test(info.label)) sawToggle = true
      if (!info.visible) lacking.push(info.id)
    }
    expect(seen.size, `elementos enfocables alcanzados (${theme})`).toBeGreaterThan(4)
    expect(sawToggle, `toggle de tema alcanzable (${theme})`).toBe(true)
    expect(lacking, `sin foco visible (${theme})`).toEqual([])
  }
})

test('a11y: acordeón FAQ operable por teclado', async ({ page }) => {
  await page.goto('/')
  await waitForHydration(page)
  const trigger = page.locator('#faq button[aria-expanded]').first()
  await trigger.scrollIntoViewIfNeeded()
  await trigger.focus()
  const before = await trigger.getAttribute('aria-expanded')
  await page.keyboard.press('Enter')
  await expect.poll(() => trigger.getAttribute('aria-expanded')).not.toBe(before)
})

test('prefers-reduced-motion: hero, process y results renderizan estado final', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  const errors: string[] = []
  page.on('console', m => { if (m.type() === 'error' && HYDRATION_RE.test(m.text())) errors.push(m.text().slice(0, 300)) })
  page.on('pageerror', e => { if (HYDRATION_RE.test(e.message)) errors.push(e.message.slice(0, 300)) })
  await page.goto('/')
  await waitForHydration(page)
  await waitForContactForm(page)
  await page.waitForTimeout(1500)
  expect(errors, 'hidratación con reduced motion').toEqual([])
  // Hero lines: no residual offset transform
  const heroTransforms = await page.locator('.hero-line-inner').evaluateAll(
    els => els.map(e => getComputedStyle(e).transform)
  )
  for (const t of heroTransforms) {
    expect(t === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(t), `hero transform ${t}`).toBe(true)
  }
  // Process: scroll in; final state = opaque and no residual offset transform
  await page.locator('#proceso').scrollIntoViewIfNeeded()
  await expect
    .poll(() =>
      page.locator('#proceso').evaluate(el =>
        Array.from(el.querySelectorAll('h2, h3, p'))
          .slice(0, 6)
          .every(i => parseFloat(getComputedStyle(i).opacity) > 0.95 && /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(getComputedStyle(i).transform))
      )
    )
    .toBe(true)
  await page.locator('#resultados, #results').first().scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const stat = await page.locator('.stat-number').first().textContent()
  expect(stat).toMatch(/[1-9]/)
  await ctx.close()
})

for (const width of [360, 390]) {
  test(`navbar mobile ${width}px: wordmark y controles completos dentro del viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await waitForHydration(page)
    await page.waitForTimeout(1000)
    const rects = await page.evaluate(() =>
      Array.from(document.querySelectorAll('nav a, nav button'))
        .map(el => ({ r: el.getBoundingClientRect(), label: el.getAttribute('aria-label') || el.textContent || '' }))
        .filter(({ r }) => r.width > 0 && r.height > 0)
        .map(({ r, label }) => ({ label: label.trim().slice(0, 30), left: r.left, right: r.right }))
    )
    expect(rects.length).toBeGreaterThan(2)
    for (const r of rects) {
      expect(r.left, `${r.label} cortado a la izquierda`).toBeGreaterThanOrEqual(0)
      expect(r.right, `${r.label} cortado a la derecha`).toBeLessThanOrEqual(width)
    }
  })
}

for (const route of ['/', '/en']) {
  for (const width of [1024, 1280, 1440]) {
    test(`titulares no se parten a mitad de palabra: ${route} @${width}`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'viewport propio')
      await page.setViewportSize({ width, height: 900 })
      await page.goto(route)
      await waitForHydration(page)
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y)
          await new Promise(r => setTimeout(r, 40))
        }
      })
      // Forbid emergency breaks, then any heading wider than its box had a word that does not fit.
      const overflowing = await page.evaluate(() => {
        const style = document.createElement('style')
        style.textContent = 'h1,h2,h3{overflow-wrap:normal!important;word-break:normal!important;hyphens:none!important}'
        document.head.appendChild(style)
        const bad = Array.from(document.querySelectorAll('h1, h2, h3'))
          .filter(h => h.scrollWidth > h.clientWidth + 1)
          .map(h => (h.textContent || '').trim().slice(0, 40))
        style.remove()
        return bad
      })
      expect(overflowing).toEqual([])
    })
  }
}

test('/en: el HTML del servidor (sin JS) ya viene en inglés', async ({ request }) => {
  const html = await (await request.get('/en')).text()
  const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? ''
  expect(nav).toContain('About me')
  expect(nav).not.toContain('Sobre mí')
  const testimonials = html.match(/<section[^>]*id="testimonios"[\s\S]*?<\/section>/)?.[0] ?? ''
  expect(testimonials.length).toBeGreaterThan(0)
  expect(testimonials).toContain('Results that speak for themselves')
  expect(testimonials).not.toContain('Resultados que hablan solos')
})

async function contrastOfMobileMenu(page: Page) {
  return page.evaluate(() => {
    const parse = (c: string) => {
      const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/)
      if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255, m[4] === undefined ? 1 : +m[4]]
      const r = c.match(/rgba?\(([^)]+)\)/)!
      const p = r[1].split(/[,\s/]+/).filter(Boolean).map(Number)
      return [p[0], p[1], p[2], p[3] ?? 1]
    }
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const menu = document.getElementById('mobile-menu')!
    const bg = parse(getComputedStyle(menu).backgroundColor)
    const page = parse(getComputedStyle(document.body).backgroundColor)
    // composite overlay over page background
    const a = bg[3]
    const eff = [0, 1, 2].map(i => bg[i] * a + page[i] * (1 - a))
    const L = lum(eff)
    return [...menu.querySelectorAll('nav button')].map(b => {
      const cs = getComputedStyle(b)
      const fg = parse(cs.color)
      const Lf = lum(fg)
      const ratio = (Math.max(L, Lf) + 0.05) / (Math.min(L, Lf) + 0.05)
      const r = (b as HTMLElement).getBoundingClientRect()
      return { text: b.textContent, ratio, border: cs.borderTopWidth, visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && +cs.opacity > 0 }
    })
  })
}

for (const theme of ['light', 'dark'] as const) {
  test(`menú móvil (${theme}): links visibles, contraste >= 4.5 y botones sin borde`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await waitForHydration(page)
    await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme)
    const toggle = page.locator('button[aria-controls="mobile-menu"]')
    await toggle.click()
    await page.locator('#mobile-menu nav button').first().waitFor({ state: 'visible' })
    await page.waitForTimeout(800)
    const items = await contrastOfMobileMenu(page)
    expect(items.length).toBeGreaterThan(3)
    for (const it of items) {
      expect(it.visible, it.text ?? '').toBe(true)
      expect(it.border, `borde ${it.text}`).toBe('0px')
      expect(it.ratio, `contraste ${it.text} (${theme})`).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('hamburguesa y cierre del menú móvil con área >= 48px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await waitForHydration(page)
  const toggle = page.locator('button[aria-controls="mobile-menu"]')
  const box = await toggle.boundingBox()
  expect(box!.width).toBeGreaterThanOrEqual(48)
  expect(box!.height).toBeGreaterThanOrEqual(48)
  await toggle.click()
  const close = await page.locator('#mobile-menu button[aria-label]').first().boundingBox()
  expect(close!.width).toBeGreaterThanOrEqual(48)
  expect(close!.height).toBeGreaterThanOrEqual(48)
})

test('results: la sección tiene h2 y las etiquetas de stats no son encabezados', async ({ page }) => {
  await page.goto('/')
  const res = page.locator('section.results-section')
  await expect(res.locator('h2')).toHaveCount(1)
  await expect(res.locator('h3')).toHaveCount(0)
})

test('madurez: botones con tipografía del sitio y sin violeta (light)', async ({ page }) => {
  await page.goto('/madurez-empresarial')
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  const offenders = await page.evaluate(() =>
    [...document.querySelectorAll('main button, section button')].filter(b => {
      const cs = getComputedStyle(b)
      return /Arial|Helvetica|system-ui|-apple-system/i.test(cs.fontFamily.split(',')[0]) || cs.backgroundColor === 'rgb(239, 239, 239)'
    }).map(b => b.textContent)
  )
  expect(offenders).toEqual([])
})
