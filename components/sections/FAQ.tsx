'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useInView, useReducedMotion, AnimatePresence, type Variants } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { blurUp } from '@/lib/animations'
import { useLanguage } from '@/contexts/LanguageContext'
import { generateContentBasedId } from '@/lib/id-utils'

const faqStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
}

const faqItem: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function FAQ() {
  const { t } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const reduceMotion = useReducedMotion() ?? false
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  // Handle hash scrolling for "titulo-faq"
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '')
      if (hash === 'titulo-faq') {
        const element = document.getElementById('titulo-faq')
        if (element) {
          // Small delay to ensure page is loaded
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 100)
        }
      }
    }
  }, [])

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i)
  }

  return (
    <section id="faq" className="section section-dark faq-section" ref={ref}>
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">09</span> {t.faq.badge}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      {/* Heading */}
      <div className="editorial-grid" style={{ marginBottom: 'clamp(2rem, 5vw, 3.5rem)' }}>
        <motion.h2
          id="titulo-faq"
          variants={blurUp}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="heading-xl col-span-8"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {t.faq.title} <span className="text-gradient">{t.faq.title2}</span>
        </motion.h2>
      </div>

      {/* Accordion: numbered rows separated by hairline rules */}
      <div className="editorial-grid">
        <motion.div
          variants={faqStagger}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="col-span-12 faq-list"
        >
          {t.faq.items.map((faq, i) => {
            const faqId = generateContentBasedId(faq.question)
            const isOpen = openIndex === i
            return (
              <motion.div key={faqId} variants={faqItem} className="faq-row">
                <h3 className="faq-row__heading">
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${faqId}`}
                    id={`faq-question-${faqId}`}
                    className="faq-row__button"
                  >
                    <span className="faq-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="faq-question heading-md" suppressHydrationWarning>
                      {faq.question}
                    </span>
                    <motion.span
                      className="faq-chevron"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                      aria-hidden="true"
                    >
                      <ChevronDown size={20} suppressHydrationWarning={true} />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${faqId}`}
                      role="region"
                      aria-labelledby={`faq-question-${faqId}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div className="faq-answer" suppressHydrationWarning={true}>
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
