'use client'

import { useEffect, useState, useRef, type RefObject } from 'react'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { scrollToElement } from '@/lib/scroll'
import { useLanguage } from '@/contexts/LanguageContext'
import { Language } from '@/lib/translations'
import { lineReveal } from '@/lib/animations'
import OptimizedImage from '@/components/ui/OptimizedImage'
import { getOptimizedImagePath } from '@/lib/image-optimization'

/* ---------- animation variants ---------- */

const stagger: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
}

const revealUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
}

const lineGrow: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
  },
}

const PHRASE_STYLE = {
  fontFamily: 'var(--font-heading)',
  fontSize: 'clamp(1.0625rem, 1.6vw, 1.25rem)',
  color: 'var(--text-primary)',
  lineHeight: 1.5,
} as const

export default function HeroClient({ ssrLanguage = 'es' }: { ssrLanguage?: Language }) {
  const { language, t } = useLanguage()
  const [mounted, setMounted] = useState(false)
  const [phraseIndex, setPhraseIndex] = useState(0)

  // Use `language` from context after mount; fall back to ssrLanguage during SSR/hydration
  const displayLanguage = mounted ? language : ssrLanguage

  const rotatingPhrases = t.hero?.rotatingPhrases || []
  const sectionRef = useRef<HTMLElement>(null)
  const line1Ref = useRef<HTMLSpanElement>(null)
  const line2Ref = useRef<HTMLSpanElement>(null)
  const line3Ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex(prev => {
        const nextIndex = (prev + 1) % (rotatingPhrases?.length || 1)
        return nextIndex
      })
    }, 3500)
    return () => clearInterval(interval)
  }, [rotatingPhrases?.length])

  const handleScroll = (href: string) => scrollToElement(href)

  // Drop will-change once the entry animation for a headline line is done.
  const clearWillChange = (ref: RefObject<HTMLSpanElement | null>) => {
    if (ref.current) ref.current.style.willChange = 'auto'
  }

  return (
    <section
      id="inicio"
      ref={sectionRef}
      className="hero-bg hero-section-scroll hero-section flex flex-col justify-center overflow-hidden"
      style={{
        position: 'relative',
        paddingTop: 'clamp(6rem, 16vh, 11rem)',
        paddingBottom: 'clamp(4rem, 10vh, 6rem)',
      }}
      aria-label="Sección principal"
    >
      <div className="editorial-grid relative z-10 w-full">
        {/* Headline — reveal per line, keyword in italic accent */}
        <h1 className="display hero-display col-span-8 mb-4 sm:mb-6">
          <span className="hero-line">
            <motion.span
              ref={line1Ref}
              custom={0}
              variants={lineReveal}
              initial="hidden"
              animate="show"
              onAnimationComplete={() => clearWillChange(line1Ref)}
              className="hero-line-inner"
            >
              {displayLanguage === 'es' ? (
                <>
                  <em className="italic-accent">Transformá</em> tu equipo.
                </>
              ) : (
                <>
                  <em className="italic-accent">Transform</em> your team.
                </>
              )}
            </motion.span>
          </span>
          <span className="hero-line">
            <motion.span
              ref={line2Ref}
              custom={1}
              variants={lineReveal}
              initial="hidden"
              animate="show"
              onAnimationComplete={() => clearWillChange(line2Ref)}
              className="hero-line-inner"
            >
              <em className="italic-accent">
                {displayLanguage === 'es' ? 'Liderá tu empresa.' : 'Lead with purpose.'}
              </em>
            </motion.span>
          </span>
          <span className="hero-line">
            <motion.span
              ref={line3Ref}
              custom={2}
              variants={lineReveal}
              initial="hidden"
              animate="show"
              onAnimationComplete={() => clearWillChange(line3Ref)}
              className="hero-line-inner"
            >
              {displayLanguage === 'es' ? (
                <>
                  <em className="italic-accent">Escalá</em> sin límites.
                </>
              ) : (
                <>
                  Scale <em className="italic-accent">without limits</em>.
                </>
              )}
            </motion.span>
          </span>
        </h1>

        {/* Meta/credential sidebar — rotating pain-point quote + trust stat */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="hero-aside col-span-4 col-start-9 flex flex-col gap-3 sm:gap-6"
        >
          <div className="hero-quote-card relative p-5 sm:p-6" suppressHydrationWarning={true}>
            <div className="flex items-start gap-3">
              <OptimizedImage
                src={getOptimizedImagePath('/images/ui/this-is-fine-meme.png').src}
                webpSrc={getOptimizedImagePath('/images/ui/this-is-fine-meme.png').webpSrc}
                fallbackSrc={
                  getOptimizedImagePath('/images/ui/this-is-fine-meme.png').fallbackSrc
                }
                alt="Meme de un perro sentado en una oficina en llamas con el lema 'This is fine', representando equipos tech abrumados por problemas de procesos y comunicación"
                width={48}
                height={48}
                className="w-10 h-10 object-cover rounded-full flex-shrink-0"
                priority={true}
                lazy={false}
              />
              <div className="flex-1 min-w-0">
                <p className="eyebrow hero-quote-eyebrow mb-2" suppressHydrationWarning={true}>
                  {displayLanguage === 'es' ? '¿Te suena esto?' : 'Does this sound familiar?'}
                </p>
                {/* All phrases are stacked invisibly in the same grid cell, so the card is
                    always as tall as the longest one and rotating never shifts the layout. */}
                <div style={{ display: 'grid' }}>
                  {rotatingPhrases.map((phrase: string, i: number) => (
                    <p
                      key={`sizer-${i}`}
                      aria-hidden="true"
                      className="italic"
                      style={{ ...PHRASE_STYLE, gridArea: '1 / 1', visibility: 'hidden' }}
                      suppressHydrationWarning={true}
                      dangerouslySetInnerHTML={{ __html: `&ldquo;${phrase}&rdquo;` }}
                    />
                  ))}
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={phraseIndex}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="italic"
                      style={{ ...PHRASE_STYLE, gridArea: '1 / 1' }}
                      suppressHydrationWarning={true}
                      dangerouslySetInnerHTML={{
                        __html: `&ldquo;${mounted ? rotatingPhrases[phraseIndex] : displayLanguage === 'en' ? "My team doesn't make <span class='web-underline'>decisions</span> without me" : "Mi equipo no toma <span class='web-underline'>decisiones</span> sin mí"}&rdquo;`,
                      }}
                    />
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <p
            className="text-sm leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
            suppressHydrationWarning={true}
          >
            {displayLanguage === 'es'
              ? 'Más de 20 años en tecnología · 10+ años de coaching'
              : 'Over 20 years in technology · 10+ years of agile consulting'}
          </p>
        </motion.div>

        {/* Lead + CTAs */}
        <motion.div variants={stagger} initial="hidden" animate="visible" className="col-span-7">
          <motion.div
            variants={lineGrow}
            className="divider-gold mb-5 hidden sm:block"
            style={{ width: '64px', height: '1px', marginInline: 0 }}
          />

          <motion.p variants={revealUp} className="lead-text mb-6 sm:mb-8" suppressHydrationWarning={true}>
            {displayLanguage === 'es'
              ? 'Te acompaño a construir equipos autónomos, procesos que escalen, y una cultura que retenga y desafíe al talento.'
              : 'I help you build teams that work without you micromanaging, processes that scale, and a culture where people want to stay.'}
          </motion.p>

          {/* CTAs — animación independiente, visible a los ~300ms sin esperar el stagger */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row gap-4 sm:gap-6"
          >
            <a
              href="#contacto"
              onClick={e => {
                e.preventDefault()
                handleScroll('#contacto')
              }}
              className="btn-hero-primary"
              aria-label={
                displayLanguage === 'es'
                  ? 'Agendar sesión gratuita de coaching - Ir al formulario de contacto'
                  : 'Book free coaching session - Go to contact form'
              }
            >
              {displayLanguage === 'es' ? 'AGENDA GRATIS TU SESIÓN' : 'BOOK YOUR FREE SESSION'} →
            </a>
            <motion.button
              className="btn-secondary"
              onClick={() => handleScroll('#proceso')}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              aria-label={
                displayLanguage === 'es'
                  ? 'Conocer el método de coaching - Ir a sección de proceso'
                  : 'Learn about coaching method - Go to process section'
              }
            >
              {displayLanguage === 'es' ? 'Conocé mi método ↓' : 'See my method ↓'}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator — animated mouse */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 cursor-pointer bg-transparent border-0 z-10"
        onClick={() => handleScroll('#sobre-mi')}
        aria-label="Desplazarse hacia abajo"
      >
        <div
          className="relative rounded-full"
          style={{
            width: 24,
            height: 40,
            border: '2px solid var(--text-muted)',
            transition: 'border-color 0.3s',
          }}
          suppressHydrationWarning={true}
        >
          <motion.div
            className="absolute left-1/2 -translate-x-1/2 rounded-full"
            style={{
              width: 4,
              height: 8,
              top: 6,
              background: 'var(--gold-primary)',
            }}
            suppressHydrationWarning={true}
            animate={{ y: [0, 14, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.button>
    </section>
  )
}
