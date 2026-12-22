'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, type Variants } from 'framer-motion'
import { Search, Compass, Zap, Star } from 'lucide-react'
import { blurUp } from '@/lib/animations'
import { useLanguage } from '@/contexts/LanguageContext'

const stepReveal: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.1 * i, ease: [0.22, 1, 0.36, 1] },
  }),
}

const numeralSwap: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } },
}

export default function Process() {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  // The reduced-motion branch swaps markup, so it must not apply before hydration
  // (the server always renders the pinned layout).
  const systemReducedMotion = useReducedMotion()
  const [isHydrated, setIsHydrated] = useState(false)
  useEffect(() => setIsHydrated(true), [])
  const prefersReducedMotion = isHydrated && !!systemReducedMotion

  const [activeStep, setActiveStep] = useState(0)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])
  const pinContainerRef = useRef<HTMLDivElement>(null)
  const pinContentRef = useRef<HTMLDivElement>(null)

  const steps = [
    {
      number: '01',
      icon: Search,
      title: t.process.steps.diagnostico.title,
      description: t.process.steps.diagnostico.description,
    },
    {
      number: '02',
      icon: Compass,
      title: t.process.steps.diseno.title,
      description: t.process.steps.diseno.description,
    },
    {
      number: '03',
      icon: Zap,
      title: t.process.steps.ejecucion.title,
      description: t.process.steps.ejecucion.description,
    },
    {
      number: '04',
      icon: Star,
      title: t.process.steps.autonomia.title,
      description: t.process.steps.autonomia.description,
    },
  ]

  // Active-step detection: a thin observation band around the viewport's
  // vertical center. Whichever step crosses it becomes "active" and drives
  // the pinned numeral. Skipped entirely under prefers-reduced-motion, where
  // the section renders a plain static list instead (no scroll-driven swap).
  useEffect(() => {
    if (prefersReducedMotion) return

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          const idx = stepRefs.current.findIndex(el => el === entry.target)
          if (idx !== -1) setActiveStep(idx)
        })
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )

    stepRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [prefersReducedMotion])

  // Manual scroll-linked pin (compositor-friendly transform, rAF-throttled
  // scroll listener). native position:sticky is declared on .process-sticky
  // for forward-compat, but it can't actually engage — see the CSS comment
  // in styles/components/process.css. This clamp reproduces the exact same
  // "stick at `top`, then release once the column runs out of room" math a
  // working position:sticky would do, driven off the pinned column's own
  // (unaffected) natural flow position.
  useEffect(() => {
    if (prefersReducedMotion) return
    let ticking = false

    const updatePin = () => {
      ticking = false
      const container = pinContainerRef.current
      const content = pinContentRef.current
      if (!container || !content) return
      // content is position:absolute, so it contributes no height to
      // container by default. On the ≤767px grid collapse the pinned
      // column no longer shares a row with the (taller) steps column, so
      // without this the container would collapse to ~0 height and the
      // pinned numeral would overlap the steps list below it. Reserving
      // the content's own height also naturally caps its travel range to
      // ~0 there, degrading to a plain static heading — matching the
      // "simple stacked list" mobile fallback with no extra branching.
      container.style.minHeight = `${content.offsetHeight}px`
      const topOffset = parseFloat(getComputedStyle(container).top) || 96
      const rect = container.getBoundingClientRect()
      const maxOffset = Math.max(0, rect.height - content.offsetHeight)
      const offset = Math.min(Math.max(topOffset - rect.top, 0), maxOffset)
      content.style.transform = `translateY(${offset}px)`
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(updatePin)
      }
    }

    updatePin()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [prefersReducedMotion])

  const active = steps[activeStep]
  const ActiveIcon = active.icon

  return (
    <section id="proceso" className="section section-surface section-gold-border-top" ref={ref}>
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">05</span> {t.process.badge}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      {/* Heading + subtitle */}
      <div className="editorial-grid" style={{ marginBottom: 'clamp(2.5rem, 6vw, 4rem)' }}>
        <motion.h2
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="heading-xl col-span-7"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t.process.title} <em className="italic-accent">{t.process.title2}</em> {t.process.title3}
        </motion.h2>

        <motion.p
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="lead-text col-span-4 col-start-9"
          style={{ alignSelf: 'end' }}
        >
          {t.process.subtitle}
        </motion.p>
      </div>

      {prefersReducedMotion ? (
        /* Reduced motion: plain static numbered list — no pin, no scroll-driven swap. */
        <div className="editorial-grid" style={{ rowGap: 'clamp(2rem, 5vw, 3rem)' }}>
          {steps.map(step => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="col-span-12"
                style={{
                  display: 'flex',
                  gap: '1.5rem',
                  alignItems: 'flex-start',
                  borderTop: '1px solid var(--hairline)',
                  paddingTop: '1.5rem',
                }}
              >
                <Icon
                  size={24}
                  strokeWidth={1.5}
                  style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '0.25rem' }}
                  aria-hidden="true"
                />
                <div>
                  <span className="eyebrow" style={{ color: 'var(--accent)' }}>
                    {step.number}
                  </span>
                  <h3
                    className="heading-md"
                    style={{ fontFamily: 'var(--font-heading)', margin: '0.5rem 0 0.75rem' }}
                  >
                    {step.title}
                  </h3>
                  <p className="body-text">{step.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Sticky scrollytelling: pinned active numeral (left) + steps that scroll past (right). */
        <div className="editorial-grid" style={{ rowGap: 'clamp(2.5rem, 6vw, 3.5rem)' }}>
          <div className="col-span-5 process-sticky" ref={pinContainerRef}>
            <div ref={pinContentRef} style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.number}
                  variants={numeralSwap}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <ActiveIcon
                    size={28}
                    strokeWidth={1.5}
                    style={{ color: 'var(--accent)', marginBottom: '1rem' }}
                    aria-hidden="true"
                  />
                  <span className="display" style={{ display: 'block', color: 'var(--accent)' }}>
                    {active.number}
                  </span>
                  <h3
                    className="heading-lg"
                    style={{ fontFamily: 'var(--font-heading)', marginTop: '0.5rem' }}
                  >
                    {active.title}
                  </h3>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div
            className="process-steps col-span-6 col-start-7"
            style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(4rem, 10vw, 7rem)' }}
          >
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                ref={el => {
                  stepRefs.current[i] = el
                }}
                custom={i}
                variants={stepReveal}
                initial="hidden"
                animate={isInView ? 'visible' : 'hidden'}
                className="process-timeline-step"
                style={{
                  borderTop: '1px solid var(--hairline)',
                  paddingTop: '1.5rem',
                  opacity: activeStep === i ? 1 : 0.5,
                  transition: 'opacity 0.3s ease',
                }}
              >
                <span className="eyebrow" style={{ color: 'var(--accent)' }}>
                  {step.number}
                </span>
                <h3
                  className="heading-md"
                  style={{ fontFamily: 'var(--font-heading)', margin: '0.5rem 0 0.75rem' }}
                >
                  {step.title}
                </h3>
                <p className="body-text">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
