'use client'

import { useRef } from 'react'
import { motion, useInView, type Variants } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { scrollToElement } from '@/lib/scroll'
import { blurUp } from '@/lib/animations'
import { useLanguage } from '@/contexts/LanguageContext'

const itemReveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: 0.15 + i * 0.12,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

export default function ForWho() {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="para-quien" className="section section-surface section-gold-border-top" ref={ref}>
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">02</span> {t.forWho.badge}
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
          {t.forWho.title}
          {t.forWho.titleHighlight && <span> {t.forWho.titleHighlight}</span>}
        </motion.h2>

        <motion.p
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="lead-text col-span-4 col-start-9"
          style={{ alignSelf: 'end' }}
          dangerouslySetInnerHTML={{ __html: t.forWho.subtitle }}
        />
      </div>

      {/* Numbered list */}
      <div className="editorial-grid" style={{ rowGap: 'clamp(2.5rem, 6vw, 3.5rem)' }}>
        {t.forWho.profiles.map((profile, i) => (
          <motion.div
            key={i}
            custom={i}
            variants={itemReveal}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            className="col-span-4"
            style={{ borderTop: '1px solid var(--hairline)', paddingTop: '1.5rem' }}
          >
            <span
              className="heading-lg"
              style={{
                fontFamily: 'var(--font-heading)',
                color: 'var(--accent)',
                display: 'block',
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>

            <h3
              className="heading-md"
              style={{
                fontFamily: 'var(--font-heading)',
                marginTop: '1rem',
                marginBottom: '0.75rem',
              }}
            >
              {profile.title}
            </h3>

            <p className="body-text" style={{ marginBottom: '1rem' }}>
              {profile.description}
            </p>

            <p className="eyebrow" style={{ color: 'var(--accent)' }}>
              {profile.pain}
            </p>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <div className="editorial-grid" style={{ marginTop: 'clamp(2.5rem, 6vw, 4rem)' }}>
        <motion.div
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="col-span-12"
        >
          <button
            className="inline-flex items-center gap-2 bg-transparent border-0 cursor-pointer p-0 text-sm font-semibold uppercase tracking-widest transition-all"
            style={{ color: 'var(--accent)', letterSpacing: '0.1em' }}
            onClick={() => scrollToElement('contacto')}
            onMouseEnter={e => {
              e.currentTarget.style.gap = '12px'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.gap = '8px'
            }}
          >
            {t.forWho.cta}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </section>
  )
}
