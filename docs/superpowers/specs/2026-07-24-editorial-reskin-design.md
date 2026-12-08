# Reskin editorial — ELEVA CONSULTORIA (homepage, Fase 1)

**Fecha:** 2026-07-24
**Rama:** `feat/editorial-reskin`
**Estado:** Diseño aprobado — pendiente plan de implementación

## Contexto

La landing actual (Next.js 16, React 19, framer-motion) funciona pero **lee como
plantilla SaaS oscura genérica**. Diagnóstico:

- **Tipografía default**: Inter + Space Grotesk, el par de Google Fonts más usado
  en landings tech. Cero carácter.
- **Kit "dark template"**: `glass-card` + `backdrop-blur`, `text-gradient`
  violeta→terracota en cada título, `badge` pill por sección, orbs, partículas,
  cursor glow, shimmer en botones y cards.
- **Grilla inexistente**: todo es stack centrado (`text-center`, `container`
  1200px). Todas las secciones comparten el mismo layout; no hay grilla
  editorial, asimetría ni ritmo.
- **CSS podrido**: `globals.css` de ~2600 líneas con guerras de `!important`,
  `button::before` global, specificity fights, y **dos capas de tokens de color
  en conflicto** (`:root` plano en `globals.css` con valores oscuros vs.
  `:root.light/.dark/.system` en `globals-theme.css`).

**La idea, el contenido y la estructura se mantienen.** Cambia la piel: tokens,
tipografía, grilla, componentes, motion. Es una página de **un consultor** →
editorial pero **serio y creíble**, sin gimmicks de estudio de diseño.

## Objetivos

1. Reemplazar el look genérico por un sistema **editorial / Swiss tipográfico**
   con criterio real de fuentes y grilla.
2. Sistema de diseño **theme-aware** (claro papel + oscuro cálido) con un único
   origen de tokens y toggle.
3. Homepage ES/EN + navbar + footer completos, en ambos temas (Fase 1).
4. Limpiar la deuda de CSS que hace inviable reskinear encima.

## No-objetivos (Fase 2, spec aparte)

Rediseño de grilla de subpáginas: `/servicios`, `/sobre-mi`, `/precios`, `/faq`,
`/testimonios`, `/casos-de-estudio`, `/madurez-empresarial`. Heredarán tokens y
fuentes nuevas en Fase 1 (se verán consistentes, no rotas), pero su layout
editorial es Fase 2.

## Decisiones de diseño (aprobadas)

| Eje | Decisión |
|---|---|
| Dirección | Editorial / Swiss tipográfico |
| Paleta | Theme-aware: claro (papel+tinta) + oscuro (negro cálido+crema) |
| Acento | **Único: terracota.** Fuera violeta y todos los `text-gradient` |
| Fuentes | **Fraunces** (display serif, itálica para énfasis) + **Geist** (UI/body), vía `next/font/google` |
| Alcance | Fase 1: sistema + homepage ES/EN + navbar/footer + toggle |
| Motion | Editorial base + 3 momentos firma; se eliminan partículas/orbs/shimmer/cursor glow |
| Tono | Consultor serio, credible, sin gimmicks |

## 1 · Sistema de tokens (una sola capa, theme-aware)

Se elimina el conflicto de dos capas. Origen único:
`:root` = tema claro (default), `[data-theme="dark"]` = overrides.
`<html>` recibe `data-theme` desde un script anti-flash inline en `<head>` que
lee `localStorage` y cae a `prefers-color-scheme`. Se elimina el hardcode
`colorScheme: 'dark'` de `layout.tsx`.

```
                   CLARO (papel)      OSCURO (negro cálido)
--bg               #F4F0E8            #14110D
--surface          #FBF9F4            #1C1813
--elevated         #EDE7DB            #24201A
--ink (texto)      #1A1712            #EDE6D8
--text-secondary   #4A443B            #B8AF9E
--text-muted       #6E675B            #8A8271
--hairline         #D8D0C2            #322C22
--accent (texto)   #A34A2E            #D07B52
--accent-mark      #C2603F            #D07B52
```

Requisito: contraste **WCAG AA** verificado en ambos temas (4.5:1 texto,
3:1 UI/large). Toggle sol/luna en navbar. Default respeta `prefers-color-scheme`.

## 2 · Tipografía y grilla

**Fraunces** (variable, ejes `opsz` + `wght`, con itálica) para display/headings.
**Geist** para UI y body. Ambas vía `next/font/google` self-hosted, subset
`latin`, pesos acotados. Se eliminan Inter y Space Grotesk.

```
Escala tipográfica
  display (hero)  Fraunces  clamp(3rem, 8vw, 7rem)     lh 1.02  ls -0.02em
  h2 sección      Fraunces  clamp(2rem, 4vw, 3.25rem)  lh 1.08
  h3              Fraunces  clamp(1.375rem, 2vw, 1.75rem)
  lead            Geist     clamp(1.125rem, 1.5vw, 1.375rem)  lh 1.6
  body            Geist     1.0625–1.125rem            lh 1.65
  kicker/eyebrow  Geist     0.8125rem  UPPERCASE  ls 0.14em
```

Énfasis: palabra clave en *Fraunces itálica* + subrayado/regla fina en acento.
Nunca gradient.

**Grilla de 12 columnas expuesta**, max ~1240px, gutter fluido. Rompe el stack
centrado: bloques de texto en 6–8 columnas con márgenes generosos, asimetría y
ritmo de baseline. Cada sección abre con **número (01–11) + kicker + regla fina**,
que reemplaza el combo centrado `badge` pill + `divider-gold`.

## 3 · Lenguaje de componentes

| Actual (genérico) | Nuevo (editorial) |
|---|---|
| `badge` pill | **kicker** `01 / Servicios` + hairline, sin fondo pill |
| `glass-card` blur+shimmer | **surface card** plana, borde 1px hairline, hover sutil (borde + `translateY(-2px)`) |
| `text-gradient` violeta | tinta sólida + itálica Fraunces + subrayado acento |
| `divider-gold` gradiente | regla fina 1px (`--hairline`) |
| `btn-primary` naranja glow + `::before` shimmer | botón sobrio (tinta/acento), focus ring visible, sin shimmer |
| orbs, partículas, CursorGlow, noise | **eliminados** (grain sutil opcional en papel) |

Los componentes base viven en `components/ui/` y CSS modular (ver §6). Se conserva
`OptimizedImage`, `ErrorBoundary`, la lógica de `Button`/`Card`/`Input` (se
restylea, no se reescribe la API).

## 4 · Tratamiento por sección (mismo copy, layout nuevo)

Orden intacto (constraint duro: **Contact último**):

1. **Hero** — asimétrico: titular Fraunces grande (7–8 col) + lead + CTA;
   columna angosta derecha con meta/credencial. **Firma: reveal serif línea por
   línea.** Sin campo de partículas. Mantiene split `HeroServer`/`HeroClient`
   (hidratación) y `pathname` prop.
2. **Clients** — de marquee decorativo a fila "trabajé con" acotada por hairlines,
   sobria. Marquee CSS (`clients-marquee`) se mantiene, restyleado.
3. **ForWho** — lista/grid numerada, tipografía grande.
4. **Services** — grid bento/editorial con spans asimétricos (no 3 glass-cards
   iguales).
5. **About** — layout revista: retrato + columna de texto corrido + pull-quote en
   itálica. **Se eliminan los hacks de overflow mobile** (`.about-section .lead-text`
   con `!important`), reemplazados por grilla correcta.
6. **Process** — **Firma: sticky/scrollytelling.** Pasos pineados mientras el
   contenido scrollea; numerales Fraunces grandes.
7. **Results** — numerales Fraunces enormes con **count-up** (`react-countup`, ya
   es dependencia) al entrar en viewport; separadores hairline.
8. **Testimonials** — cita grande en Fraunces itálica, atribución en versalitas
   (`TestimonialsSimple.tsx`).
9. **Pricing** — comparación editorial. Snap-scroll horizontal mobile se mantiene
   (`PlanCarousel`/`Pricing`); destacado por peso tipográfico + acento (no glow).
10. **FAQ** — acordeón editorial, reglas hairline, numerado.
11. **Contact** — form editorial (encabezado izq + form der). **Lógica wizard 4
    pasos intacta** (`ConversationalContactForm`, `useContactForm`, Zod, flujo
    Web3Forms→Resend). **Sello nano footer embebido se mantiene dentro de
    `Contact.tsx`.**

**Navbar** — editorial: wordmark + nav links Geist + toggle tema + CTA sobrio.
Se elimina el glass redondeado inferior. **Footer.tsx** (subpáginas) restyleado
con el nuevo sistema.

## 5 · Motion

- **Base**: reveals `fade+rise` recalibrados (más calmos/rápidos) desde
  `lib/animations.ts`. Respeta `prefers-reduced-motion`.
- **Firma 1**: Hero — reveal tipográfico línea por línea (clip/translate).
- **Firma 2**: Process — sticky scrollytelling (una sola sección).
- **Firma 3**: Results — count-up al ver.
- **Eliminados**: partículas, orbs, `glass-card::before` shimmer,
  `button::before` shimmer, `CursorGlow`.
- framer-motion se mantiene como librería; se prefiere CSS para transiciones
  simples. Solo propiedades compositor-friendly (`transform`, `opacity`, `clip-path`).

## 6 · Arquitectura y limpieza

- **CSS modular**: se parte `app/globals.css` (~2600 líneas) en:
  - `styles/tokens.css` — custom properties + temas
  - `styles/typography.css` — escala + familias
  - `styles/base.css` — reset + elementos base
  - `styles/components/*.css` — kicker, surface-card, button, rule, form, navbar…
  Se eliminan `!important` innecesarios, selectores globales agresivos
  (`button::before`, `.section::before`) y las guerras de specificity.
- **Se mantiene**: i18n (`LanguageContext`, `translations.ts`), **copy sin tocar**,
  orden de secciones, `force-static` + `revalidate: 3600`, SEO/JSON-LD,
  Cal.com/Resend/Web3Forms, dynamic imports (`PageSections` barrel + los de
  `page.tsx`/`en/page.tsx`).
- **Fuentes**: `Fraunces` + `Geist` en `layout.tsx` vía `next/font/google`;
  se actualizan `--font-heading`/`--font-body`. Preload del peso display + body.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Subpáginas comparten clases (`glass-card`, `badge`, `section`, botones) y heredan el reskin | Mantener esas clases funcionales bajo los tokens nuevos (restyle, no romper). **QA visual de las 7 subpáginas** en ambos temas antes de cerrar Fase 1 |
| Peso de fuentes (Fraunces variable + Geist) contra presupuesto | Subset `latin`, pesos acotados, preload solo lo crítico. Verificar < 150kb JS / < 30kb CSS |
| Flash de tema incorrecto (FOUC de color) | Script anti-flash inline en `<head>` seteando `data-theme` antes del paint |
| Regresión de hidratación (i18n usa `useSSRLanguage`, hero split) | Conservar el patrón SSR actual; no mover lógica de idioma a server sin `mounted` guard |

## Criterios de éxito

- [ ] Homepage ES **y** EN renderizan en tema claro **y** oscuro sin FOUC.
- [ ] Cero `text-gradient`, `glass-card` blur, `badge` pill, orbs, partículas o
      cursor glow en el homepage.
- [ ] Fraunces en headings, Geist en UI/body; Inter y Space Grotesk eliminadas.
- [ ] Cada sección abre con número + kicker + regla; al menos 4 secciones usan
      grilla no-centrada (asimétrica/bento).
- [ ] 3 momentos firma implementados (hero reveal, Process sticky, Results count-up).
- [ ] Contraste WCAG AA en ambos temas; navegación por teclado; `prefers-reduced-motion`
      respetado; focus rings visibles.
- [ ] `npm run build` verde; presupuesto < 150kb JS / < 30kb CSS landing.
- [ ] QA visual de subpáginas: nada roto en ambos temas.
- [ ] `Contact` sigue último con el sello nano embebido; wizard 4 pasos funcional.

## Defaults asumidos (aprobados, vetables)

- Violeta afuera; terracota como único acento.
- `CursorGlow` eliminado.
- Grain sutil opcional en el tema papel.
