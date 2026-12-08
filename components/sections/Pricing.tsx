'use client'

import { useRef } from 'react'
import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { scrollToElement } from '@/lib/scroll'
import { blurUp } from '@/lib/animations'
import { useLanguage } from '@/contexts/LanguageContext'

const planCard: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      delay: 0.25 + i * 0.15,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

// prefers-reduced-motion: same `hidden` state (hydration safe), reveals instantly.
const planCardInstant: Variants = {
  hidden: planCard.hidden,
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
}

const featureStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.3 } },
}

const featureItem: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function Pricing() {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const reduceMotion = useReducedMotion() ?? false

  const handleScroll = (href: string) => scrollToElement(href)

  const plans = [
    {
      id: 'individual',
      name: t.pricing.plans.liderazgo.name,
      description: t.pricing.plans.liderazgo.description,
      features: t.pricing.plans.liderazgo.features,
      cta: t.pricing.consultPlan,
      featured: false,
      badge: null,
    },
    {
      id: 'transformacion',
      name: t.pricing.plans.organizacional.name,
      description: t.pricing.plans.organizacional.description,
      features: t.pricing.plans.organizacional.features,
      cta: t.pricing.consultPlan,
      featured: true,
      badge: t.pricing.mostPopular,
    },
    {
      id: 'elite',
      name: t.pricing.plans.personalizado.name,
      description: t.pricing.plans.personalizado.description,
      features: t.pricing.plans.personalizado.features,
      cta: t.pricing.consultPlan,
      featured: false,
      badge: null,
    },
  ]

  return (
    <section id="precios" className="section section-surface section-gold-border-top" ref={ref}>
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">08</span> {t.pricing.badge}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      {/* Heading */}
      <div className="editorial-grid" style={{ marginBottom: 'clamp(2rem, 5vw, 3.5rem)' }}>
        <motion.h2
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="heading-xl col-span-8"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t.pricing.title} <span className="text-gradient">{t.pricing.title2}</span>
        </motion.h2>
        <motion.p
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="col-span-6"
          style={{ color: 'var(--text-muted)', margin: 0 }}
        >
          {t.pricing.subtitle}
        </motion.p>
      </div>

      {/* Plans: 3-col comparison on desktop, horizontal snap-scroll on mobile */}
      <div className="editorial-grid">
        <div className="col-span-12 pricing-track" data-pricing-track>
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              custom={i}
              variants={reduceMotion ? planCardInstant : planCard}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              className={`pricing-card${plan.featured ? ' featured' : ''}`}
            >
              {/* Badge row: fixed height keeps every card aligned */}
              <p className="eyebrow pricing-card__badge" style={{ color: 'var(--accent)' }}>
                {plan.badge}
              </p>

              {/* Plan name */}
              <h3 className="heading-md pricing-card__name" style={{ fontFamily: 'var(--font-heading)' }}>
                {plan.name}
              </h3>

              {/* Description */}
              <p className="pricing-card__desc">{plan.description}</p>

              {/* Features */}
              <motion.ul
                variants={featureStagger}
                initial="hidden"
                animate={isInView ? 'visible' : 'hidden'}
                className="pricing-card__features"
              >
                {plan.features.map(feature => (
                  <motion.li key={feature} variants={featureItem} className="pricing-feature">
                    <CheckCircle2 className="pricing-check" size={16} aria-hidden="true" />
                    <span>{feature}</span>
                  </motion.li>
                ))}
              </motion.ul>

              {/* CTA */}
              <button className="pricing-cta" onClick={() => handleScroll('#contacto')}>
                {plan.cta}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer note */}
      <div className="editorial-grid" style={{ marginTop: 'clamp(2.5rem, 6vw, 4rem)' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="col-span-12 pricing-note"
        >
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: '0 0 0.5rem' }}>
            {t.pricing.doubt}
          </p>
          <button
            className="pricing-note__link"
            onClick={() => {
              const target = document.querySelector('#contacto')
              if (target) {
                target.scrollIntoView({ behavior: 'smooth' })
              }
            }}
          >
            {t.pricing.contactText}
          </button>
        </motion.div>
      </div>
    </section>
  )
}
