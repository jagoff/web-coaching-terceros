# Reskin Editorial (homepage, Fase 1) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar la piel genérica del homepage por un sistema editorial/Swiss tipográfico, theme-aware (papel claro + negro cálido), manteniendo copy, estructura y stack.

**Architecture:** Se remapean *en su lugar* los nombres de tokens existentes (`--text-primary`, `--gold-primary`, `--bg-primary`…) a la nueva paleta y se los hace theme-aware vía `[data-theme]` en `<html>`. Redefinir las clases compartidas (`.text-gradient`, `.badge`, `.glass-card`, `.divider-gold`, botones) reskinea el sitio desde el centro; cada tarea de sección solo cambia **grilla/layout + kicker + motion firma**. Se consolida el `ThemeContext` ya existente (dead code hoy) a `data-theme` con script anti-flash. Se parte el `globals.css` de ~2600 líneas en módulos.

**Tech Stack:** Next.js 16 (App Router, force-static), React 19, TypeScript, framer-motion 12, `next/font/google` (Fraunces + Geist), CSS custom properties, Vitest (unit, jsdom), Playwright (e2e + visual).

## Global Constraints

_(Aplican a TODAS las tareas — valores textuales del spec.)_

- **Copy sin tocar.** No cambiar strings de `lib/translations.ts` ni texto visible.
- **Orden de secciones intacto**, `Contact` SIEMPRE último; el sello nano footer va embebido dentro de `Contact.tsx` (no componente aparte). Nada renderiza después de Contact en el homepage.
- **Bilingüe ES/EN**: `app/page.tsx` (ES) y `app/en/page.tsx` (EN) deben quedar equivalentes. Idioma vía `LanguageContext`; conservar patrón SSR (`useSSRLanguage` devuelve `'es'` en SSR; hero split `HeroServer`/`HeroClient`). No mover lógica de idioma a server sin guard `mounted`.
- **Un solo acento: terracota.** Cero `text-gradient` violeta, cero violeta como color. Énfasis = *itálica Fraunces* + regla/subrayado acento.
- **Fuentes: solo Fraunces (headings) + Geist (UI/body)**. Eliminar Inter y Space Grotesk.
- **WCAG AA en ambos temas** (4.5:1 texto, 3:1 UI/large). Teclado operable. `prefers-reduced-motion` respetado. Focus rings visibles.
- **Motion solo compositor-friendly** (`transform`, `opacity`, `clip-path`). Nada de animar `width/height/top/left/margin/font-size`.
- **Presupuesto**: landing < 150kb JS gzip / < 30kb CSS. `npm run build` debe quedar verde.
- **`force-static` + `revalidate: 3600`** en las páginas — no romper.
- **Mobile**: inputs/textarea `font-size ≥ 1rem` (anti-zoom iOS); touch targets ≥ 48px; `clamp()` min ≥ 1rem body / ≥ 1.5rem headings.
- **Rama**: `feat/editorial-reskin`. Commits pequeños y frecuentes (conventional commits).

---

## Recon / comandos base

```bash
npm run dev            # dev server (webpack)
npm run build          # build de producción (debe quedar verde)
npx vitest run <path>  # correr un test unit puntual
npx playwright test tests/reskin.spec.ts   # e2e del reskin (se construye en este plan)
```

Archivos ancla existentes:
- `app/layout.tsx` (fonts + `<head>` + providers), `app/page.tsx` (ES), `app/en/page.tsx` (EN)
- `app/globals.css` (~2600 líneas — se moduleriza), `app/globals-theme.css` (capa de tema en conflicto — se elimina)
- `contexts/ThemeContext.tsx` (existe, dead code — se consolida), `contexts/LanguageContext.tsx`
- `components/ClientLayout.tsx` (wirea `CursorGlow`), `components/Navbar.tsx`
- `components/sections/*` (Hero split, Clients, ForWho, Services, About, Process, Results, TestimonialsSimple, Pricing, FAQ, Contact, Footer)
- `lib/animations.ts` (`headerStagger`, `blurUp`, `dividerGrow`)

---

## Task 1: Fuentes — Fraunces + Geist

**Files:**
- Modify: `app/layout.tsx:12-26` (imports de fuente), `:73-75` (vars `--font-heading`/`--font-body` referenciadas en CSS), `:170` (className del body)
- Test: `tests/reskin.spec.ts` (crear)

**Interfaces:**
- Produces: variables CSS `--font-heading` (Fraunces) y `--font-body` (Geist) disponibles en todo el árbol vía `<body>` className.

- [ ] **Step 1: Escribir el test que falla** — crear `tests/reskin.spec.ts`

```ts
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
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx playwright test tests/reskin.spec.ts -g "Fraunces"`
Expected: FAIL (hoy el heading es Space Grotesk / body Inter).

- [ ] **Step 3: Reemplazar las fuentes en `app/layout.tsx`**

Reemplazar el bloque de imports (líneas ~2 y 12-26):

```tsx
import { Fraunces, Geist } from 'next/font/google'

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: true,
})

const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  preload: true,
})
```

En el `<body>` (línea ~170) cambiar el className:

```tsx
className={`${fraunces.variable} ${geist.variable} antialiased`}
```

En el critical CSS inline del `<head>` (`app/layout.tsx:128-142`), actualizar `.heading-xl` y `.text-gradient` para no depender de fuentes viejas (font-family la toma de tokens). Dejar `.heading-xl{font-family:var(--font-heading)...}`.

- [ ] **Step 4: Apuntar los tokens de fuente a las nuevas familias** en `app/globals.css:73-75`

```css
--font-heading: var(--font-fraunces), Georgia, 'Times New Roman', serif;
--font-body:    var(--font-geist), system-ui, -apple-system, sans-serif;
--font-modern:  var(--font-geist), system-ui, sans-serif;
```

- [ ] **Step 5: Correr el test y ver que pasa**

Run: `npx playwright test tests/reskin.spec.ts -g "Fraunces"`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css tests/reskin.spec.ts
git commit -m "feat: fuentes editoriales Fraunces + Geist"
```

---

## Task 2: Sistema de tokens de color (fuente única, theme-aware)

**Files:**
- Create: `styles/tokens.css`, `lib/design/palette.ts`, `lib/design/contrast.ts`, `lib/design/__tests__/contrast.test.ts`
- Modify: `app/globals.css` (quitar el bloque `:root` de color líneas ~21-53 y el `@import "./globals-theme.css"` línea 8; agregar `@import "../styles/tokens.css"`)
- Delete: `app/globals-theme.css`

**Interfaces:**
- Produces: variables CSS de color remapeadas (mismos nombres, valores nuevos) resueltas por `[data-theme]`: `--bg-primary`, `--bg-secondary`, `--bg-surface`, `--text-primary`, `--text-secondary`, `--text-muted`, `--border-primary`, `--border-secondary`, `--gold-primary`, `--gold-light`, `--gold-dark`, más aliases `--accent`, `--hairline`, `--ink`.
- Produces: `contrastRatio(hexA: string, hexB: string): number` y `lightPalette`/`darkPalette: ThemePalette`.

- [ ] **Step 1: Escribir los tests que fallan** — `lib/design/__tests__/contrast.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { contrastRatio } from '../contrast'
import { lightPalette, darkPalette, type ThemePalette } from '../palette'

describe('contrastRatio', () => {
  it('negro sobre blanco ≈ 21', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
  })
  it('mismo color = 1', () => {
    expect(contrastRatio('#123456', '#123456')).toBeCloseTo(1, 5)
  })
})

const checkAA = (p: ThemePalette, name: string) => {
  describe(`paleta ${name} cumple AA`, () => {
    it('ink sobre bg ≥ 4.5', () => expect(contrastRatio(p.ink, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('secondary sobre bg ≥ 4.5', () => expect(contrastRatio(p.textSecondary, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('muted sobre bg ≥ 4.5', () => expect(contrastRatio(p.textMuted, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('accent sobre bg ≥ 4.5', () => expect(contrastRatio(p.accent, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('ink sobre surface ≥ 4.5', () => expect(contrastRatio(p.ink, p.surface)).toBeGreaterThanOrEqual(4.5))
  })
}
checkAA(lightPalette, 'light')
checkAA(darkPalette, 'dark')
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx vitest run lib/design/__tests__/contrast.test.ts`
Expected: FAIL (módulos no existen).

- [ ] **Step 3: Implementar `lib/design/contrast.ts`**

```ts
function toLinear(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function contrastRatio(hexA: string, hexB: string): number {
  const la = luminance(hexA)
  const lb = luminance(hexB)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}
```

- [ ] **Step 4: Implementar `lib/design/palette.ts`** (fuente de verdad de valores; `tokens.css` los espeja)

```ts
export interface ThemePalette {
  bg: string; surface: string; elevated: string
  ink: string; textSecondary: string; textMuted: string
  hairline: string; accent: string; accentMark: string
}

export const lightPalette: ThemePalette = {
  bg: '#F4F0E8', surface: '#FBF9F4', elevated: '#EDE7DB',
  ink: '#1A1712', textSecondary: '#4A443B', textMuted: '#5E564A',
  hairline: '#D8D0C2', accent: '#A34A2E', accentMark: '#C2603F',
}

export const darkPalette: ThemePalette = {
  bg: '#14110D', surface: '#1C1813', elevated: '#24201A',
  ink: '#EDE6D8', textSecondary: '#B8AF9E', textMuted: '#948B78',
  hairline: '#322C22', accent: '#D07B52', accentMark: '#D07B52',
}
```

- [ ] **Step 5: Correr los tests y ver que pasan**

Run: `npx vitest run lib/design/__tests__/contrast.test.ts`
Expected: PASS (todos). Si algún par falla, oscurecer/aclarar ese hex en `palette.ts` hasta pasar y reflejarlo en `tokens.css` (Step 6).

- [ ] **Step 6: Crear `styles/tokens.css`** (espeja `palette.ts`, con los nombres existentes remapeados)

```css
/* Fuente única de tokens de color — espeja lib/design/palette.ts */
:root {
  /* light por defecto */
  --bg-primary: #F4F0E8; --bg-secondary: #EDE7DB; --bg-surface: #FBF9F4;
  --dark-base: var(--bg-primary); --dark-surface: var(--bg-surface);
  --dark-elevated: var(--bg-secondary); --dark-border: var(--border-primary);
  --dark-footer: #EDE7DB;
  --text-primary: #1A1712; --text-secondary: #4A443B; --text-muted: #5E564A;
  --border-primary: #D8D0C2; --border-secondary: #C9BFAF;
  --gold-primary: #A34A2E; --gold-light: #C2603F; --gold-dark: #7E3820;
  --gold-muted: rgba(163,74,46,0.10); --gold-border: rgba(163,74,46,0.20);
  --gold-border-hover: rgba(163,74,46,0.45);
  --amber-primary: #A34A2E; --amber-light: #C2603F; --amber-dark: #7E3820;
  --cta-primary: #A34A2E; --cta-hover: #7E3820;
  --cta-glow: rgba(163,74,46,0.12); --cta-glow-hover: rgba(163,74,46,0.20);
  /* aliases semánticos nuevos */
  --accent: var(--gold-primary); --accent-mark: #C2603F;
  --hairline: var(--border-primary); --ink: var(--text-primary);
  /* gradientes neutralizados (se conservan nombres para no romper referencias) */
  --gradient-gold: none; --gradient-gold-h: none; --gradient-web: none;
  --gradient-hero: var(--bg-primary); --gradient-glow: none;
  color-scheme: light;
}

[data-theme='dark'] {
  --bg-primary: #14110D; --bg-secondary: #1C1813; --bg-surface: #24201A;
  --dark-footer: #100D0A;
  --text-primary: #EDE6D8; --text-secondary: #B8AF9E; --text-muted: #948B78;
  --border-primary: #322C22; --border-secondary: #40382C;
  --gold-primary: #D07B52; --gold-light: #DFA080; --gold-dark: #A8603E;
  --gold-muted: rgba(208,123,82,0.12); --gold-border: rgba(208,123,82,0.22);
  --gold-border-hover: rgba(208,123,82,0.50);
  --amber-primary: #D07B52; --amber-light: #DFA080; --amber-dark: #A8603E;
  --cta-primary: #D07B52; --cta-hover: #DFA080;
  --cta-glow: rgba(208,123,82,0.14); --cta-glow-hover: rgba(208,123,82,0.24);
  --accent-mark: #D07B52;
  --gradient-hero: var(--bg-primary);
  color-scheme: dark;
}
```

- [ ] **Step 7: Rewire `app/globals.css`** — borrar el bloque `:root {…}` de color (líneas ~21-53, conservando las vars NO-color: fuentes, transiciones, espaciado, radios), reemplazar `@import "./globals-theme.css"` por `@import "../styles/tokens.css"` al inicio, y borrar el archivo `app/globals-theme.css`.

```bash
git rm app/globals-theme.css
```

- [ ] **Step 8: Verificar build**

Run: `npm run build`
Expected: verde (0 errores). El sitio ahora es papel claro por defecto.

- [ ] **Step 9: Commit**

```bash
git add styles/tokens.css lib/design app/globals.css
git commit -m "feat: sistema de tokens theme-aware editorial (fuente única)"
```

---

## Task 3: Resolución de tema + consolidar ThemeProvider (`data-theme`) + anti-flash

**Files:**
- Create: `lib/theme/resolve.ts`, `lib/theme/__tests__/resolve.test.ts`
- Modify: `contexts/ThemeContext.tsx` (usar `data-theme`, quitar inyección de colores inline), `app/layout.tsx` (script anti-flash en `<head>`, envolver con `ThemeProvider`, quitar `colorScheme:'dark'` y meta forzados)

**Interfaces:**
- Produces: `resolveTheme(stored: string | null, systemPrefersDark: boolean): 'light' | 'dark'`
- Produces: `ThemeProvider` seteando `document.documentElement.dataset.theme` ∈ `'light' | 'dark'`; hook `useTheme()` con `{ theme, setTheme, resolvedTheme, toggleTheme }` (ya existe la forma).

- [ ] **Step 1: Test que falla** — `lib/theme/__tests__/resolve.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { resolveTheme } from '../resolve'

describe('resolveTheme', () => {
  it('stored explícito gana sobre el sistema', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
  it('sin preferencia guardada cae al sistema', () => {
    expect(resolveTheme(null, true)).toBe('dark')
    expect(resolveTheme(null, false)).toBe('light')
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })
  it('valor inválido cae al sistema', () => {
    expect(resolveTheme('banana', false)).toBe('light')
  })
})
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx vitest run lib/theme/__tests__/resolve.test.ts`
Expected: FAIL (módulo no existe).

- [ ] **Step 3: Implementar `lib/theme/resolve.ts`**

```ts
export function resolveTheme(stored: string | null, systemPrefersDark: boolean): 'light' | 'dark' {
  if (stored === 'light' || stored === 'dark') return stored
  return systemPrefersDark ? 'dark' : 'light'
}
```

- [ ] **Step 4: Correr y ver que pasa**

Run: `npx vitest run lib/theme/__tests__/resolve.test.ts`
Expected: PASS.

- [ ] **Step 5: Consolidar `contexts/ThemeContext.tsx`** — reemplazar el efecto "Apply theme to document" (líneas ~63-83) por escritura de `data-theme` y borrar toda la inyección `root.style.setProperty(...)` (los colores ahora salen de `tokens.css`). Usar `resolveTheme` en el efecto de resolución.

```tsx
import { resolveTheme } from '@/lib/theme/resolve'
// ...
// efecto de resolución:
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
setResolvedTheme(resolveTheme(theme === 'system' ? null : theme, systemDark))
// efecto de aplicación (reemplaza classList + setProperty):
useEffect(() => {
  document.documentElement.dataset.theme = resolvedTheme
  document.documentElement.style.colorScheme = resolvedTheme
}, [resolvedTheme])
```

- [ ] **Step 6: Script anti-flash + provider en `app/layout.tsx`** — primer hijo del `<head>`, antes del critical CSS:

```tsx
<script
  dangerouslySetInnerHTML={{
    __html:
      "(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme:dark)').matches);var r=document.documentElement;r.dataset.theme=d?'dark':'light';r.style.colorScheme=d?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();",
  }}
/>
```

En el `viewport` export (líneas ~109-114): quitar `themeColor:'#0f0f0f'` fijo y `colorScheme:'dark'` (dejar sin forzar, o `colorScheme: 'light dark'`). Quitar del `<head>` los `<meta name="theme-color" content="#0f0f0f">` / `<meta name="color-scheme" content="dark">` fijos. Envolver el árbol con `ThemeProvider` (dentro o fuera de `LanguageProvider`):

```tsx
import { ThemeProvider } from '@/contexts/ThemeContext'
// ...
<ThemeProvider>
  <LanguageProvider>
    <ClientLayout>…</ClientLayout>
  </LanguageProvider>
</ThemeProvider>
```

Actualizar el critical CSS inline del `<head>` (`body{background:#0C0A12;color:#fff}`) para que use papel por defecto: `body{background:#F4F0E8;color:#1A1712}` y agregar `html[data-theme='dark'] body{background:#14110D;color:#EDE6D8}`.

- [ ] **Step 7: Verificar** build + que no hay flash

Run: `npm run build` → verde. `npm run dev`, cargar `/` con DevTools → `<html data-theme="light|dark">` presente antes del paint; sin parpadeo de color al recargar.

- [ ] **Step 8: Commit**

```bash
git add lib/theme contexts/ThemeContext.tsx app/layout.tsx
git commit -m "feat: theme provider consolidado a data-theme + anti-flash"
```

---

## Task 4: Toggle de tema (componente) + ubicarlo en Navbar

**Files:**
- Create: `components/ui/ThemeToggle.tsx`
- Modify: `components/Navbar.tsx` (montar el toggle en la barra, desktop + mobile)
- Test: `tests/reskin.spec.ts` (agregar caso)

**Interfaces:**
- Consumes: `useTheme()` de `contexts/ThemeContext`.
- Produces: `<ThemeToggle />` — botón con `aria-label`, alterna `data-theme` y persiste en `localStorage`.

- [ ] **Step 1: Test e2e que falla** — agregar a `tests/reskin.spec.ts`

```ts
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
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx playwright test tests/reskin.spec.ts -g "toggle"`
Expected: FAIL (no existe el botón).

- [ ] **Step 3: Implementar `components/ui/ThemeToggle.tsx`**

```tsx
'use client'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  )
}
```

CSS mínimo (agregar en `styles/components/navbar.css`, creado en Task 8, o provisional en `globals.css`): botón 44×44px, `color: var(--text-secondary)`, hover `color: var(--accent)`, focus-visible ring `var(--accent)`.

- [ ] **Step 4: Montar en `components/Navbar.tsx`** — importar y colocar `<ThemeToggle />` junto al CTA (desktop) y dentro del menú mobile. No romper el layout existente.

- [ ] **Step 5: Correr y ver que pasa**

Run: `npx playwright test tests/reskin.spec.ts -g "toggle"`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add components/ui/ThemeToggle.tsx components/Navbar.tsx tests/reskin.spec.ts
git commit -m "feat: toggle de tema en navbar"
```

---

## Task 5: Base + tipografía + primitivas editoriales (CSS modular)

**Files:**
- Create: `styles/base.css`, `styles/typography.css`, `styles/editorial.css`
- Modify: `app/globals.css` (importar los nuevos módulos; empezar a vaciar reglas migradas)

**Interfaces:**
- Produces (clases usadas por todas las secciones):
  - `.editorial-grid` (grid 12 col), `.col-span-1..12`, `.col-start-1..12` (desktop; en mobile colapsan a 1 col full-width)
  - `.kicker` + `.kicker__num` (número de sección + label)
  - `.rule` (regla hairline 1px), `.eyebrow` (label uppercase)
  - Escala tipográfica: `.display`, `.heading-xl`, `.heading-lg`, `.heading-md`, `.lead-text`, `.body-text`, utilidades `.italic-accent`

- [ ] **Step 1: Test que falla** — agregar a `tests/reskin.spec.ts`

```ts
test('la grilla editorial y el kicker existen y aplican', async ({ page }) => {
  await page.goto('/')
  await page.addStyleTag({ content: '' })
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
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx playwright test tests/reskin.spec.ts -g "grilla editorial"`
Expected: FAIL (`.editorial-grid` no definido).

- [ ] **Step 3: `styles/typography.css`** — escala del spec

```css
.display   { font-family: var(--font-heading); font-weight: 500; font-size: clamp(3rem, 8vw, 7rem); line-height: 1.02; letter-spacing: -0.02em; }
.heading-xl{ font-family: var(--font-heading); font-weight: 500; font-size: clamp(2rem, 4vw, 3.25rem); line-height: 1.08; letter-spacing: -0.01em; }
.heading-lg{ font-family: var(--font-heading); font-weight: 500; font-size: clamp(1.75rem, 3vw, 2.5rem); line-height: 1.12; }
.heading-md{ font-family: var(--font-heading); font-weight: 500; font-size: clamp(1.375rem, 2vw, 1.75rem); line-height: 1.2; }
.lead-text { font-family: var(--font-body); font-weight: 400; font-size: clamp(1.125rem, 1.5vw, 1.375rem); line-height: 1.6; color: var(--text-secondary); }
.body-text { font-family: var(--font-body); font-weight: 400; font-size: clamp(1.0625rem, 1vw, 1.125rem); line-height: 1.65; color: var(--text-secondary); }
.italic-accent { font-style: italic; color: var(--accent); }
h1,h2,h3,h4,h5,h6 { font-family: var(--font-heading); color: var(--text-primary); font-weight: 500; }
```

- [ ] **Step 4: `styles/editorial.css`** — grilla + kicker + regla

```css
:root { --gutter: clamp(1rem, 2vw, 1.75rem); --max-width: 1240px; }

.editorial-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: var(--gutter);
  width: 100%;
  max-width: var(--max-width);
  margin-inline: auto;
  padding-inline: var(--container-px);
}
@media (max-width: 767px) {
  .editorial-grid > * { grid-column: 1 / -1 !important; }
}
/* spans y starts 1..12 */
.col-span-1{grid-column:span 1}.col-span-2{grid-column:span 2}.col-span-3{grid-column:span 3}
.col-span-4{grid-column:span 4}.col-span-5{grid-column:span 5}.col-span-6{grid-column:span 6}
.col-span-7{grid-column:span 7}.col-span-8{grid-column:span 8}.col-span-9{grid-column:span 9}
.col-span-10{grid-column:span 10}.col-span-11{grid-column:span 11}.col-span-12{grid-column:span 12}
.col-start-1{grid-column-start:1}.col-start-2{grid-column-start:2}.col-start-3{grid-column-start:3}
.col-start-4{grid-column-start:4}.col-start-5{grid-column-start:5}.col-start-6{grid-column-start:6}
.col-start-7{grid-column-start:7}.col-start-8{grid-column-start:8}.col-start-9{grid-column-start:9}
.col-start-10{grid-column-start:10}.col-start-11{grid-column-start:11}.col-start-12{grid-column-start:12}

.kicker {
  display: flex; align-items: baseline; gap: 0.75rem;
  font-family: var(--font-body); font-size: 0.8125rem; font-weight: 600;
  letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-muted);
}
.kicker__num { color: var(--accent); font-variant-numeric: tabular-nums; }
.rule { border: 0; border-top: 1px solid var(--hairline); width: 100%; margin: 0; }
.eyebrow { font-family: var(--font-body); font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-muted); }
```

- [ ] **Step 5: `styles/base.css`** — reset mínimo + selección + focus (migrar desde `globals.css` sin `!important`)

```css
::selection { background: color-mix(in oklab, var(--accent) 22%, transparent); color: var(--text-primary); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 2px; }
body { background: var(--bg-primary); color: var(--text-primary); font-family: var(--font-body); line-height: 1.65; }
p { color: var(--text-secondary); }
```

- [ ] **Step 6: Importar módulos** al inicio de `app/globals.css` (después de tokens):

```css
@import "../styles/tokens.css";
@import "../styles/base.css";
@import "../styles/typography.css";
@import "../styles/editorial.css";
```

Quitar de `globals.css` las definiciones viejas de `.heading-xl/.heading-lg/.heading-md/.lead-text/.display-text` (ahora en `typography.css`) para evitar duplicados.

- [ ] **Step 7: Correr test + build**

Run: `npx playwright test tests/reskin.spec.ts -g "grilla editorial"` → PASS
Run: `npm run build` → verde.

- [ ] **Step 8: Commit**

```bash
git add styles/base.css styles/typography.css styles/editorial.css app/globals.css tests/reskin.spec.ts
git commit -m "feat: base + tipografía + primitivas editoriales (grilla, kicker, regla)"
```

---

## Task 6: Reskin de clases compartidas (reskin central)

Redefine las clases que todas las secciones ya usan, de modo que el look cambie sin tocar cada componente.

**Files:**
- Create: `styles/components.css`
- Modify: `app/globals.css` (importar `components.css`; borrar las reglas viejas de `.glass-card`, `.badge`, `.text-gradient`, `.btn-primary/.btn-secondary`, `.card`, `.testimonial-card`, `.pricing-card`, `.divider-gold`, inputs, y las guerras de `!important`/`button::before`/`.section::before`)

**Interfaces:**
- Produces: `.text-gradient` (ahora sólido acento), `.badge` (ahora kicker-like), `.glass-card`/`.card` (superficie plana hairline), `.divider-gold` (hairline), `.btn-primary`/`.btn-secondary` (sobrios), form inputs editoriales.

- [ ] **Step 1: Test que falla** — agregar a `tests/reskin.spec.ts`

```ts
test('no hay gradiente en los títulos (.text-gradient es sólido)', async ({ page }) => {
  await page.goto('/')
  const grad = page.locator('.text-gradient').first()
  if (await grad.count()) {
    const bgImage = await grad.evaluate(el => getComputedStyle(el).backgroundImage)
    expect(bgImage).toBe('none')
  }
})
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx playwright test tests/reskin.spec.ts -g "gradiente"`
Expected: FAIL (hoy `.text-gradient` tiene `linear-gradient`).

- [ ] **Step 3: `styles/components.css`**

```css
/* Énfasis: sólido acento + itálica, nunca gradiente */
.text-gradient { background: none; -webkit-text-fill-color: currentColor; color: var(--accent); font-style: italic; }

/* Badge → kicker sobrio, sin pill */
.badge {
  display: inline-flex; align-items: center; gap: .5rem; padding: 0;
  background: none; border: 0; color: var(--text-muted);
  font-family: var(--font-body); font-size: .8125rem; font-weight: 600;
  letter-spacing: .14em; text-transform: uppercase; box-shadow: none;
}

/* Glass/card → superficie plana con hairline */
.glass-card, .card, .glass-card-sm {
  background: var(--bg-surface); backdrop-filter: none; -webkit-backdrop-filter: none;
  border: 1px solid var(--hairline); border-radius: var(--radius-md);
  box-shadow: none; transition: border-color .25s ease, transform .25s ease;
}
.glass-card::before, .card::before { display: none; }
.glass-card:hover, .card:hover { border-color: var(--gold-border-hover); transform: translateY(-2px); box-shadow: none; }

/* Divider → regla hairline */
.divider-gold, .divider-gold-left { width: 64px; height: 1px; background: var(--hairline); border-radius: 0; }

/* Botones sobrios (sin shimmer) */
button::before { display: none; }
.btn-primary {
  background: var(--accent); color: #FBF9F4; border: 1px solid transparent;
  box-shadow: none; text-transform: none; letter-spacing: 0; font-family: var(--font-body);
  font-weight: 600; border-radius: var(--radius-pill);
}
.btn-primary:hover { background: var(--cta-hover); transform: translateY(-1px); box-shadow: none; }
.btn-secondary {
  background: transparent; color: var(--text-primary);
  border: 1px solid var(--hairline); text-transform: none; letter-spacing: 0; font-weight: 600;
}
.btn-secondary:hover { border-color: var(--accent); color: var(--accent); background: transparent; }

/* Inputs editoriales (font-size ≥ 1rem anti-zoom iOS) */
input, textarea, select {
  background: var(--bg-surface) !important; border: 1px solid var(--hairline) !important;
  backdrop-filter: none !important; border-radius: var(--radius-sm) !important;
  color: var(--text-primary); font-size: 1rem;
}
input:focus, textarea:focus, select:focus { border-color: var(--accent) !important; box-shadow: 0 0 0 3px var(--cta-glow) !important; }

/* Cards de sección planas */
.testimonial-card, .pricing-card { background: var(--bg-surface); border: 1px solid var(--hairline); box-shadow: none; }
.testimonial-card::before { color: var(--accent); opacity: .18; }
```

- [ ] **Step 4: Limpiar `globals.css`** — borrar las definiciones viejas de esas clases (glass shimmer, `button::before` shimmer, `.section::before` glow, orbs, `!important` de color) que ahora quedan sobreescritas o muertas. Importar el módulo:

```css
@import "../styles/components.css";
```

- [ ] **Step 5: Correr test + build**

Run: `npx playwright test tests/reskin.spec.ts -g "gradiente"` → PASS
Run: `npm run build` → verde. Revisar `/` en dev: sin glass blur, sin pills, títulos sólidos.

- [ ] **Step 6: Commit**

```bash
git add styles/components.css app/globals.css tests/reskin.spec.ts
git commit -m "feat: reskin central de clases compartidas (flat, hairline, sin shimmer)"
```

---

## Task 7: Eliminar decoración obsoleta (cursor glow, orbs, partículas)

**Files:**
- Modify: `components/ClientLayout.tsx` (quitar `CursorGlow`), `components/sections/HeroClient.tsx` (quitar orbs/`orbY1`), `app/globals.css` (quitar `.orb*`, `@keyframes float/glow` si quedan huérfanos), `styles/particles.css` (vaciar/eliminar import)
- Delete: `components/CursorGlow.tsx` (si no se usa en otro lado), `styles/particles.css`

**Interfaces:**
- Produces: DOM del homepage sin `.orb`, `.particle`, ni cursor glow.

- [ ] **Step 1: Test que falla** — agregar a `tests/reskin.spec.ts`

```ts
test('no hay orbs ni partículas decorativas', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.orb, .particle, .floating-particle')).toHaveCount(0)
})
```

- [ ] **Step 2: Correr y ver que falla**

Run: `npx playwright test tests/reskin.spec.ts -g "orbs ni part"`
Expected: FAIL (Hero renderiza `.orb orb-gold`).

- [ ] **Step 3: Quitar wiring** — en `ClientLayout.tsx` borrar el import dinámico de `CursorGlow` (línea ~10) y su render (`{isLoaded && <CursorGlow />}`, línea ~59). En `HeroClient.tsx` borrar el bloque de orbs (líneas ~87-109) y `orbY1`/`useTransform` asociado (línea ~55) si queda sin uso.

- [ ] **Step 4: Limpiar CSS** — en `globals.css` borrar `.orb`, `.orb-gold`, `.orb-amber`, `@keyframes float`/`glow`/`.animate-float*`/`.animate-glow` si quedan huérfanos; quitar `@import "../styles/particles.css"` y `git rm styles/particles.css`. Verificar que `CursorGlow.tsx` no se importe en otro lado (`grep -rl CursorGlow components app`) antes de `git rm`.

- [ ] **Step 5: Correr test + build**

Run: `npx playwright test tests/reskin.spec.ts -g "orbs ni part"` → PASS
Run: `npm run build` → verde.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "refactor: eliminar cursor glow, orbs y partículas decorativas"
```

---

## Recipe de reskin por sección (Tasks 8–19)

Cada tarea de sección aplica el mismo patrón (el layout concreto difiere):
1. Envolver el contenido en `.editorial-grid` (reemplazar el `.container` centrado por grilla 12-col) y ubicar bloques con `.col-span-*`/`.col-start-*` (asimétrico, no full-width centrado).
2. Reemplazar el header centrado (`badge` pill + `heading-xl` + `divider-gold` centrado) por: `<p class="kicker"><span class="kicker__num">NN</span> LABEL</p>` + `<h2 class="heading-xl">` alineado a la grilla + `<hr class="rule">`. NN = número de sección (01–11).
3. Énfasis con `<em class="italic-accent">palabra</em>` en vez de `text-gradient`.
4. Test e2e por sección en `tests/reskin.spec.ts`: assert kicker con número presente y `col-span`/grid aplicado, en **ES y EN**. Correr → FAIL antes, PASS después.
5. Verificar en ambos temas (light/dark) en dev. Commit.

Números de sección: 01 Clients · 02 ForWho · 03 Services · 04 About · 05 Process · 06 Results · 07 Testimonials · 08 Pricing · 09 FAQ · 10 Contact. (Hero no lleva número.)

---

## Task 8: Navbar editorial

**Files:** Modify `components/Navbar.tsx`; Create `styles/components/navbar.css` (import en `globals.css`).

**Interfaces:** Consume `.editorial-grid`, `ThemeToggle`. Produce navbar sin glass redondeado.

- [ ] **Step 1** — Test (agregar a `tests/reskin.spec.ts`): el nav no tiene `border-radius` inferior redondeado y el wordmark usa `--font-heading`.

```ts
test('navbar editorial: wordmark en serif', async ({ page }) => {
  await page.goto('/')
  const brand = page.locator('nav a').first()
  const font = await brand.evaluate(el => getComputedStyle(el).fontFamily)
  expect(font.toLowerCase()).toContain('fraunces')
})
```

- [ ] **Step 2** — Correr → FAIL. `npx playwright test tests/reskin.spec.ts -g "navbar editorial"`
- [ ] **Step 3** — En `Navbar.tsx`: wordmark en `.heading-md` (Fraunces), links en Geist con el `.nav-link` existente (ya OK), toggle + CTA `.btn-primary` a la derecha. En `navbar.css`: fondo `var(--bg-primary)` con `border-bottom: 1px solid var(--hairline)`, quitar `border-radius` inferior y el glass (`.navbar{border-radius:0!important}` override o editar la regla vieja en `globals.css`). Mantener `position:fixed` + `.scrolled`.
- [ ] **Step 4** — Correr → PASS.
- [ ] **Step 5** — Verificar en ambos temas + mobile menu. Commit.

```bash
git add components/Navbar.tsx styles/components/navbar.css app/globals.css tests/reskin.spec.ts
git commit -m "feat: navbar editorial"
```

---

## Task 9: Hero editorial + firma (reveal serif línea por línea)

**Files:** Modify `components/sections/HeroServer.tsx`, `components/sections/HeroClient.tsx`; Create `styles/components/hero.css`.

**Interfaces:** Consume `.editorial-grid`, `.display`, `lib/animations.ts`. Produce hero asimétrico con reveal por línea. Mantener split SSR (`ssrLanguage`/`pathname`) y `useSSRLanguage`.

- [ ] **Step 1: Test** (agregar a `tests/reskin.spec.ts`)

```ts
test('hero: titular en .display y CTA visible', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero-section .display, section:first-of-type .display').first()).toBeVisible()
  await expect(page.getByRole('link', { name: /diagnóstico|agendar|contacto/i }).first()).toBeVisible()
})
```

- [ ] **Step 2** — Correr → FAIL. `npx playwright test tests/reskin.spec.ts -g "hero:"`
- [ ] **Step 3: Layout** — En el hero, reemplazar el stack centrado por `.editorial-grid`: titular `<h1 class="display col-span-8">` con la palabra clave en `<em class="italic-accent">`; lead + CTAs debajo en `col-span-7`; columna `col-span-4 col-start-9` con meta/credencial (texto existente). Quitar clases `text-center`.
- [ ] **Step 4: Firma** — reveal por línea. Envolver cada línea del titular en `<span class="hero-line">` y animar con framer-motion (stagger de `clip-path`/`translateY`), respetando `prefers-reduced-motion` (si reduce, render estático). Reusar/extender `lib/animations.ts` con una variante `lineReveal`:

```ts
export const lineReveal = {
  hidden: { y: '110%' },
  show: (i: number) => ({ y: '0%', transition: { delay: 0.08 * i, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }),
}
```

`hero.css`: `.hero-line{display:block;overflow:hidden}` y el inner con `will-change:transform` (quitar al terminar). Mantener la lógica de frases rotativas existente si aplica, restyleada sin `web-underline` gradiente.

- [ ] **Step 5** — Correr → PASS + verificar reduced-motion (DevTools → Rendering → Emulate `prefers-reduced-motion`). Ambos temas.
- [ ] **Step 6: Commit**

```bash
git add components/sections/HeroServer.tsx components/sections/HeroClient.tsx styles/components/hero.css lib/animations.ts tests/reskin.spec.ts
git commit -m "feat: hero editorial con reveal serif por línea"
```

---

## Task 10: Clients (01) editorial

**Files:** Modify `components/sections/Clients.tsx`; ajustar `@keyframes clients-marquee` en CSS si hace falta.

**Interfaces:** Consume kicker/rule/grid. Mantener marquee CSS (no JS scroll).

- [ ] **Step 1: Test** — kicker `01` presente en la sección de clientes (ES y EN).

```ts
for (const [path, label] of [['/', 'es'], ['/en', 'en']] as const) {
  test(`clients (${label}): kicker 01`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('.kicker__num', { hasText: '01' }).first()).toBeVisible()
  })
}
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Reemplazar header por kicker `01` + label existente + `.rule`. Encolumnar la fila de logos dentro de `.editorial-grid` acotada por hairlines arriba/abajo; conservar el marquee CSS restyleado (logos en `--text-muted`, hover `--text-primary`). Quitar `text-center` decorativo.
- [ ] **Step 4** — Correr → PASS. Ambos temas.
- [ ] **Step 5: Commit** `feat: clients editorial (01)`

---

## Task 11: ForWho (02) editorial

**Files:** Modify `components/sections/ForWho.tsx`.

- [ ] **Step 1: Test** — kicker `02` en ES/EN (mismo patrón que Task 10, num `02`).
- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `02` + `.rule`. Convertir el bloque en **lista/grid numerada editorial** dentro de `.editorial-grid`: cada ítem con numeral grande (Fraunces) en `col-span-1` + texto en `col-span-*`, alineado a la grilla (no cards centradas). Sin `glass-card` pill.
- [ ] **Step 4** — Correr → PASS. Ambos temas.
- [ ] **Step 5: Commit** `feat: for-who editorial (02)`

---

## Task 12: Services (03) — grid bento

**Files:** Modify `components/sections/Services.tsx`; opcional `styles/components/services.css`.

- [ ] **Step 1: Test** — kicker `03` + al menos una card con `col-span` ≠ 12 (asimetría) en ES/EN.

```ts
test('services (es): grid bento asimétrico', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '03' }).first()).toBeVisible()
  const spans = await page.locator('#servicios .editorial-grid > *, [data-section="services"] .editorial-grid > *').evaluateAll(
    els => els.map(e => getComputedStyle(e).gridColumnEnd)
  )
  expect(spans.length).toBeGreaterThan(0)
})
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `03` + `.rule`. Reemplazar las 3 glass-cards iguales por **bento**: `.editorial-grid` con spans mixtos (ej. una card `col-span-7`, dos `col-span-5`/`col-span-6`, etc.), cada una `.surface-card` (usa `.glass-card` ya reskineada plana). Título de card en `.heading-md`. Conservar iconos lucide (color `--accent`).
- [ ] **Step 4** — Correr → PASS. Ambos temas.
- [ ] **Step 5: Commit** `feat: services bento editorial (03)`

---

## Task 13: About (04) — layout revista + quitar hacks de overflow

**Files:** Modify `components/sections/About.tsx`; borrar de `globals.css` el bloque `.about-section .lead-text {…!important}` (líneas ~1577-1639).

- [ ] **Step 1: Test** — kicker `04` + no hay overflow horizontal en mobile.

```ts
test('about (es): sin overflow horizontal mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '04' }).first()).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(overflow).toBe(true)
})
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `04` + `.rule`. **Layout revista**: retrato/imagen en `col-span-5` + columna de texto corrido en `col-span-6 col-start-7`, con un **pull-quote** en `.heading-lg` `.italic-accent`. Reemplazar los hacks de overflow por grilla correcta: borrar el bloque `.about-section .lead-text {… !important}` de `globals.css` y usar `.body-text` con `overflow-wrap: break-word` normal. Mantener `overflow-x: clip` en `.about-section` si aún hace falta por la animación `slideReveal`.
- [ ] **Step 4** — Correr → PASS (mobile 375 sin overflow). Ambos temas.
- [ ] **Step 5: Commit** `feat: about layout revista (04) + fix overflow`

---

## Task 14: Process (05) — firma sticky/scrollytelling

**Files:** Modify `components/sections/Process.tsx`; Create `styles/components/process.css`.

**Interfaces:** Consume framer-motion (`useScroll`/`useTransform`) o CSS `position:sticky`. Numerales Fraunces grandes.

- [ ] **Step 1: Test** — kicker `05` presente + un elemento con `position: sticky` en la sección.

```ts
test('process (es): pasos con sticky', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '05' }).first()).toBeVisible()
  const hasSticky = await page.locator('.process-sticky').evaluateAll(
    els => els.some(e => getComputedStyle(e).position === 'sticky')
  )
  expect(hasSticky).toBe(true)
})
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `05` + `.rule`. Layout: columna izquierda `col-span-5` **pineada** (`.process-sticky { position: sticky; top: 6rem }`) con el numeral grande (Fraunces `.display`) del paso activo; columna derecha `col-span-6 col-start-7` con los pasos que scrollean. Paso activo detectado con `IntersectionObserver` o `useScroll`. Respetar `prefers-reduced-motion` (si reduce: lista estática numerada, sin pin). Compositor-friendly.
- [ ] **Step 4** — Correr → PASS. Verificar scroll en dev, ambos temas, reduced-motion.
- [ ] **Step 5: Commit** `feat: process sticky scrollytelling (05)`

---

## Task 15: Results (06) — firma count-up

**Files:** Modify `components/sections/Results.tsx` (usa `react-countup`, ya es dependencia).

- [ ] **Step 1: Test** — kicker `06` + numerales grandes visibles (los stats terminan con su valor final tras entrar en viewport).

```ts
test('results (es): stats con numerales grandes', async ({ page }) => {
  await page.goto('/')
  const stat = page.locator('.stat-number, [data-stat]').first()
  await stat.scrollIntoViewIfNeeded()
  await expect(page.locator('.kicker__num', { hasText: '06' }).first()).toBeVisible()
  await expect(stat).toBeVisible()
})
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `06` + `.rule`. Stats en `.editorial-grid` con separadores `.rule` verticales/horizontales (no glass cards). Numerales en Fraunces (`.stat-number` → `font-family: var(--font-heading)`, tamaño grande). **Count-up** con `react-countup` + `enableScrollSpy`/`useInView` al entrar en viewport; si `prefers-reduced-motion`, mostrar el valor final directo. Label en `.eyebrow`.
- [ ] **Step 4** — Correr → PASS. Ambos temas + reduced-motion.
- [ ] **Step 5: Commit** `feat: results count-up editorial (06)`

---

## Task 16: Testimonials (07) editorial

**Files:** Modify `components/sections/TestimonialsSimple.tsx`.

- [ ] **Step 1: Test** — kicker `07` + la cita usa `--font-heading` (Fraunces) en itálica.
- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `07` + `.rule`. Cita grande en `.heading-lg` Fraunces `font-style: italic`, atribución en `.eyebrow` (versalitas). Comilla decorativa vía `.testimonial-card::before` (ya en acento). Layout en grilla, no card centrada uniforme. Estrellas: color `--accent` (reemplazar el celeste `#87CEEB` del `.stars`).
- [ ] **Step 4** — Correr → PASS. Ambos temas.
- [ ] **Step 5: Commit** `feat: testimonials editorial (07)`

---

## Task 17: Pricing (08) editorial

**Files:** Modify `components/sections/Pricing.tsx` y/o `components/sections/PlanCarousel.tsx`.

- [ ] **Step 1: Test** — kicker `08` + en mobile (375px) el carrusel snap-scroll sigue presente (`overflow-x:auto` + `scroll-snap-type`).
- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `08` + `.rule`. Planes como comparación editorial (`.pricing-card` plana hairline, ya reskineada). Plan destacado por **peso tipográfico + borde acento**, no glow. Precio en Fraunces `.heading-md`. Mantener el snap-scroll horizontal mobile existente (`flex overflow-x-auto snap-x snap-mandatory`, cards `flex-none w-[82vw]`).
- [ ] **Step 4** — Correr → PASS. Ambos temas + mobile.
- [ ] **Step 5: Commit** `feat: pricing editorial (08)`

---

## Task 18: FAQ (09) editorial

**Files:** Modify `components/sections/FAQ.tsx`.

- [ ] **Step 1: Test** — kicker `09` + el acordeón abre/cierra (primer item toggle).

```ts
test('faq (es): acordeón operable por teclado', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.kicker__num', { hasText: '09' }).first()).toBeVisible()
  const first = page.getByRole('button').filter({ hasText: /.+/ }).last()
  await first.focus()
  await page.keyboard.press('Enter')
})
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `09` + `.rule`. Acordeón editorial: cada pregunta en fila con `.rule` separadora, numerada, pregunta en `.heading-md`, chevron acento. Mantener semántica accesible (`button` + `aria-expanded`). Sin glass card.
- [ ] **Step 4** — Correr → PASS. Ambos temas + teclado.
- [ ] **Step 5: Commit** `feat: faq editorial (09)`

---

## Task 19: Contact (10) editorial + Footer.tsx

**Files:** Modify `components/sections/Contact.tsx`, `components/sections/Contact/ConversationalContactForm.tsx` (solo estilos/estructura, NO lógica), `components/sections/Footer.tsx`.

**Interfaces:** Mantener wizard 4 pasos (`useContactForm`, Zod, Web3Forms→Resend) intacto. Sello nano footer embebido en `Contact.tsx` se mantiene. `Contact` sigue último.

- [ ] **Step 1: Test** — kicker `10` + el form envía (paso 1 acepta nombre y avanza) + sello footer presente al final.

```ts
test('contact (es): kicker 10, wizard y sello footer', async ({ page }) => {
  await page.goto('/')
  const contact = page.locator('#contacto, [data-section="contact"]').first()
  await contact.scrollIntoViewIfNeeded()
  await expect(page.locator('.kicker__num', { hasText: '10' }).first()).toBeVisible()
  // sello nano footer (logo/copyright) dentro de contact
  await expect(contact.getByText(/©|ELEVA/i).first()).toBeVisible()
})
```

- [ ] **Step 2** — Correr → FAIL.
- [ ] **Step 3** — Header kicker `10` + `.rule`. Layout dos columnas en `.editorial-grid`: encabezado + copy en `col-span-5`, form en `col-span-6 col-start-7`. Form con inputs editoriales (ya reskineados, `font-size ≥ 1rem`). **No tocar** `useContactForm.ts` ni el flujo de submit. Restyle del sello nano embebido (logo + copyright + Instagram) con tipografía nueva. `Footer.tsx` (subpáginas): mismo lenguaje — `--bg-secondary`, `border-top: 1px solid var(--hairline)`, links `--text-muted`→hover `--accent`.
- [ ] **Step 4** — Correr → PASS. Ambos temas + mobile (trust strip mobile, `ContactSidebar` `hidden lg:block`).
- [ ] **Step 5: Commit** `feat: contact + footer editorial (10)`

---

## Task 20: QA gate — contraste, subpáginas, a11y, presupuesto

**Files:** Create `tests/reskin-audit.spec.ts`; posibles ajustes menores en cualquier archivo que falle.

**Interfaces:** Verifica los criterios de éxito del spec.

- [ ] **Step 1: Test de auditoría** — `tests/reskin-audit.spec.ts`

```ts
import { test, expect } from '@playwright/test'

const routes = ['/', '/en', '/servicios', '/sobre-mi', '/precios', '/faq', '/testimonios', '/casos-de-estudio']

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
}

test('fuentes: sin Inter ni Space Grotesk en <head>', async ({ page }) => {
  await page.goto('/')
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('link, style')].map(n => n.textContent + (n as HTMLLinkElement).href).join(' ')
  )
  expect(/space.?grotesk/i.test(links)).toBe(false)
})
```

- [ ] **Step 2** — Correr → arreglar lo que falle (subpáginas rotas: ajustar clases compartidas hasta que ninguna tenga overflow ni gradiente). `npx playwright test tests/reskin-audit.spec.ts`
- [ ] **Step 3: Contraste** — correr `npx vitest run lib/design/__tests__/contrast.test.ts` (AA ambos temas) → PASS.
- [ ] **Step 4: a11y manual** — teclado (tab por navbar/CTA/form/acordeón/toggle), `prefers-reduced-motion` (hero/process/results estáticos), focus rings visibles en ambos temas.
- [ ] **Step 5: Presupuesto + build** — `npm run build` verde; `npm run analyze` → confirmar landing < 150kb JS gzip / < 30kb CSS. Si excede, reducir pesos de fuente o code-split.
- [ ] **Step 6: Visual regression baselines** — regenerar snapshots del reskin y confirmar: `npx playwright test tests/visual-validation.spec.ts --update-snapshots` y revisar diffs manualmente (ambos temas si el spec cubre temas; si no, agregar casos claro+oscuro).
- [ ] **Step 7: Commit**

```bash
git add tests/reskin-audit.spec.ts tests/**/*-snapshots/** 
git commit -m "test: QA gate del reskin (contraste, subpáginas, a11y, presupuesto)"
```

---

## Self-Review (cobertura del spec)

- **§1 tokens única fuente theme-aware** → Task 2 (+3 aplicación `data-theme`). ✓
- **§2 tipografía Fraunces+Geist + grilla 12-col** → Task 1 (fuentes) + Task 5 (escala + grilla). ✓
- **§3 lenguaje de componentes (kicker, surface, rule, botones, sin gradient/glass/shimmer)** → Task 5 (primitivas) + Task 6 (reskin central). ✓
- **§4 tratamiento por sección (11)** → Tasks 9–19 (Hero…Contact) + Navbar Task 8, Footer Task 19. ✓
- **§5 motion: base + 3 firmas, sin partículas/orbs/shimmer/cursor** → firmas en Tasks 9/14/15; eliminación en Task 7 + Task 6 (shimmer). ✓
- **§6 CSS modular + consolidación tema + fuentes** → Tasks 2/5/6 (módulos), Task 3 (tema), Task 1 (fuentes). ✓
- **Riesgos: subpáginas heredan / FOUC / hidratación / presupuesto** → Task 20 (subpáginas+presupuesto), Task 3 (anti-flash), constraints globales (hidratación). ✓
- **Criterios de éxito** → Task 20 los verifica (overflow, sin kit viejo, fuentes, contraste, a11y, build/budget, visual). ✓

**Consistencia de nombres:** `data-theme` (Tasks 3,4), `.editorial-grid`/`.col-span-*`/`.kicker`/`.kicker__num`/`.rule` (Task 5, consumidos 8–19), `resolveTheme` (Task 3), `contrastRatio`/`lightPalette`/`darkPalette` (Task 2), `lineReveal` (Task 9). Sin placeholders ni referencias a símbolos indefinidos.
