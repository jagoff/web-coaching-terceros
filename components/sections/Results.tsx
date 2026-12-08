'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

const statReveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
}

// Same `hidden` state as statReveal (SSR/hydration safe); reveals instantly.
const statRevealInstant: Variants = {
  hidden: statReveal.hidden,
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
}

const COUNT_DURATION_MS = 2000
const COUNT_FRAMES = 70

interface CountUpProps {
  value: number
  prefix: string
  suffix: string
  started: boolean
  reduceMotion: boolean
}

function CountUp({ value, prefix, suffix, started, reduceMotion }: CountUpProps) {
  // Start at the final value so SSR HTML (crawlers, no-JS) shows real numbers;
  // the count-up animation replays from 0 once the section scrolls into view.
  const [displayed, setDisplayed] = useState(value)

  useEffect(() => {
    if (!started) return
    // prefers-reduced-motion: skip the animation and show the final value
    if (reduceMotion) {
      setDisplayed(value)
      return
    }
    let frame = 0
    const timer = setInterval(() => {
      frame++
      const progress = frame / COUNT_FRAMES
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      setDisplayed(value * easeOutQuart)
      if (frame >= COUNT_FRAMES) clearInterval(timer)
    }, COUNT_DURATION_MS / COUNT_FRAMES)
    return () => clearInterval(timer)
  }, [started, value, reduceMotion])

  const fmt = value % 1 !== 0 ? displayed.toFixed(1) : Math.round(displayed).toString()

  return (
    <span className="stat-number">
      {prefix}
      {fmt}
      {suffix}
    </span>
  )
}

export default function Results() {
  const { language, t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const reduceMotion = useReducedMotion() ?? false

  const stats =
    language === 'es'
      ? [
          {
            prefix: '+',
            value: 20,
            suffix: '',
            display: '+20',
            label: 'Años en tecnología',
            description: 'Desde infraestructura hasta liderazgo',
          },
          {
            prefix: '',
            value: 10,
            suffix: '+',
            display: '10+',
            label: 'Años de coaching ágil',
            description: 'Transformando startups y empresas tech',
          },
          {
            prefix: '',
            value: 9,
            suffix: '+',
            display: '+9',
            label: 'Certificaciones activas',
            description: 'Scrum, UX, Management 3.0, Security',
          },
          {
            prefix: '',
            value: 6,
            suffix: '',
            display: '6',
            label: 'Empresas co-fundadas',
            description: 'Mascabo, Nodok.AI, AyP',
          },
        ]
      : [
          {
            prefix: '+',
            value: 20,
            suffix: '',
            display: '+20',
            label: 'Years in technology',
            description: 'From infrastructure to leadership',
          },
          {
            prefix: '',
            value: 10,
            suffix: '+',
            display: '10+',
            label: 'Years of agile coaching',
            description: 'Transforming startups and tech companies',
          },
          {
            prefix: '',
            value: 9,
            suffix: '+',
            display: '+9',
            label: 'Active certifications',
            description: 'Scrum, UX, Management 3.0, Security',
          },
          {
            prefix: '',
            value: 6,
            suffix: '',
            display: '6',
            label: 'Companies co-founded',
            description: 'Mascabo, Nodok.AI, AyP',
          },
        ]

  return (
    <section
      id="resultados"
      ref={ref}
      className="results-section section-gold-border-top"
      style={{ background: 'var(--dark-surface)' }}
    >
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <h2 className="kicker">
            <span className="kicker__num">06</span> {t.scrollProgress.resultados}
          </h2>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      <div className="editorial-grid results-grid">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            variants={reduceMotion ? statRevealInstant : statReveal}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            className="results-stat col-span-3"
            data-stat
          >
            <CountUp
              value={stat.value}
              prefix={stat.prefix}
              suffix={stat.suffix}
              started={isInView}
              reduceMotion={reduceMotion}
            />
            <p className="eyebrow results-stat__label">{stat.label}</p>
            <p className="results-stat__desc">{stat.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
