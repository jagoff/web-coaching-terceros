'use client'

import { useRef, useEffect, useState } from 'react'
import { motion, useInView, type Variants } from 'framer-motion'
import { Flame, Gem, CheckCircle2, ArrowRight, Settings, ChevronDown } from 'lucide-react'
import { scrollToElement } from '@/lib/scroll'
import { blurUp } from '@/lib/animations'
import { useLanguage } from '@/contexts/LanguageContext'

const cardReveal: Variants = {
  hidden: { opacity: 0, y: 50, rotateX: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: {
      duration: 0.8,
      delay: 0.3 + i * 0.2,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const benefitStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.4 } },
}

const benefitItem: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function Services() {
  const { t, language } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  // Mobile only: benefit lists start collapsed (CSS hides them <768px unless open)
  const [openBenefits, setOpenBenefits] = useState<string | null>(null)

  // Handle hash scrolling for "titulo-servicios"
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '')
      if (hash === 'titulo-servicios') {
        const element = document.getElementById('titulo-servicios')
        if (element) {
          // Small delay to ensure page is loaded
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 100)
        }
      }
    }
  }, [])

  const services = [
    {
      id: 'liderazgo',
      icon: Flame,
      title: t.services.items.liderazgo.title,
      description: t.services.items.liderazgo.description,
      benefits: t.services.items.liderazgo.benefits,
      cta: t.services.knowMore,
      featured: false,
      span: 'col-span-5',
    },
    {
      id: 'organizacional',
      icon: Gem,
      title: t.services.items.organizacional.title,
      description: t.services.items.organizacional.description,
      benefits: t.services.items.organizacional.benefits,
      cta: t.services.startHere,
      featured: true,
      badge: language === 'es' ? 'MÁS SOLICITADO' : 'MOST POPULAR',
      span: 'col-span-7',
    },
    {
      id: 'frameworks',
      icon: Settings,
      title: t.services.items.frameworks.title,
      description: t.services.items.frameworks.description,
      benefits: t.services.items.frameworks.benefits,
      cta: t.services.knowMore,
      featured: false,
      span: 'col-span-12',
    },
  ]

  // Split the title so the last word can carry the accent — text stays identical,
  // only the emphasis technique changes (italic-accent, never gradient).
  const titleWords = t.services.title.split(' ')
  const titleAccent = titleWords.pop()
  const titleLead = titleWords.join(' ')

  return (
    <section id="servicios" className="section section-dark" ref={ref}>
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">03</span> {t.services.badge}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      {/* Heading */}
      <div className="editorial-grid" style={{ marginBottom: 'clamp(2.5rem, 6vw, 4rem)' }}>
        <motion.h2
          id="titulo-servicios"
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="heading-xl col-span-7"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {titleLead} <em className="italic-accent">{titleAccent}</em>
        </motion.h2>
      </div>

      {/* Bento */}
      <div
        className="editorial-grid"
        data-services-grid
        style={{ rowGap: 'clamp(2rem, 5vw, 3rem)' }}
      >
        {services.map((service, i) => {
          const Icon = service.icon
          return (
            <motion.div
              key={service.id}
              custom={i}
              variants={cardReveal}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              className={`glass-card p-6 sm:p-10 md:p-12 flex flex-col ${service.span}`}
              style={{
                perspective: '800px',
                borderColor: service.featured ? 'var(--gold-border-hover)' : undefined,
              }}
            >
              {/* Icon + Badge row */}
              <div className="flex items-center justify-between mb-6">
                <motion.div
                  className="w-14 h-14 rounded-lg flex items-center justify-center"
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--hairline)',
                    color: 'var(--accent)',
                  }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  <Icon size={26} strokeWidth={1.5} />
                </motion.div>
                {service.badge && (
                  <p className="eyebrow" style={{ color: 'var(--accent)' }}>
                    {service.badge}
                  </p>
                )}
              </div>

              <h3 className="heading-md mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                {service.title}
              </h3>

              <p className="body-text mb-6">{service.description}</p>

              <button
                type="button"
                className="services-benefits-toggle"
                aria-expanded={openBenefits === service.id}
                aria-controls={`beneficios-${service.id}`}
                onClick={() =>
                  setOpenBenefits(current => (current === service.id ? null : service.id))
                }
              >
                {openBenefits === service.id
                  ? t.services.hideIncludes
                  : `${t.services.showIncludes} (${service.benefits.length})`}
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={openBenefits === service.id ? 'is-open' : undefined}
                />
              </button>

              {/* Benefits */}
              <motion.ul
                variants={benefitStagger}
                initial="hidden"
                animate={isInView ? 'visible' : 'hidden'}
                id={`beneficios-${service.id}`}
                className={`services-benefits grid gap-x-8 gap-y-3 mb-8 flex-1 ${
                  service.span === 'col-span-12' ? 'sm:grid-cols-2' : ''
                }${openBenefits === service.id ? ' is-open' : ''}`}
              >
                {service.benefits.map(benefit => (
                  <motion.li
                    key={benefit}
                    variants={benefitItem}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle2
                      size={18}
                      className="flex-shrink-0"
                      style={{ color: 'var(--accent)' }}
                    />
                    <span className="body-text" style={{ fontSize: '0.9375rem' }}>
                      {benefit}
                    </span>
                  </motion.li>
                ))}
              </motion.ul>

              {/* CTA */}
              <button
                className="inline-flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 text-sm font-semibold uppercase tracking-widest transition-all self-start"
                style={{ color: 'var(--accent)', letterSpacing: '0.1em' }}
                onClick={() => scrollToElement('#contacto')}
                onMouseEnter={e => {
                  e.currentTarget.style.gap = '12px'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.gap = '8px'
                }}
              >
                {service.cta}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
