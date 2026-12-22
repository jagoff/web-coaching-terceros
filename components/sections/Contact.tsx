'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Instagram } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { blurUp } from '@/lib/animations'
import ConversationalContactForm from './Contact/ConversationalContactForm'
import ContactSidebar from './Contact/ContactSidebar'
import ElevaLogo from '@/components/ElevaLogo'

type Props = {
  /** Nano footer stamp (logo + © + Instagram). The homepage has no Footer, so it
   *  ends here; subpages render Footer.tsx and turn this off to avoid a duplicate. */
  showStamp?: boolean
}

export default function Contact({ showStamp = true }: Props) {
  const { language } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const isEs = language === 'es'

  return (
    <section id="contacto" className="section contact-section" ref={ref}>
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">10</span> {isEs ? 'Contacto Directo' : 'Direct Contact'}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      <div className="editorial-grid contact-grid">
        {/* Left: heading + sidebar copy (sidebar desktop only) */}
        <div className="col-span-5">
          <motion.h2
            variants={blurUp}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            className="heading-xl contact-heading"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {isEs ? 'Comenzá tu' : 'Start your'}{' '}
            <span className="text-gradient">{isEs ? 'Transformación' : 'Transformation'}</span>
          </motion.h2>
          <div className="hidden lg:block">
            <ContactSidebar />
          </div>
        </div>

        {/* Right: wizard (full width on mobile) */}
        <div className="col-span-6 col-start-7 contact-form-col">
          <ConversationalContactForm />
        </div>

        {/* Nano footer stamp: logo + copyright + Instagram, under the form column */}
        {showStamp && (
          <div className="col-span-6 col-start-7 contact-stamp">
            <ElevaLogo
              language={isEs ? 'es' : 'en'}
              className="h-8 w-auto"
              title={isEs ? 'ELEVA Consultoría' : 'ELEVA Consulting'}
            />

            <p className="contact-stamp__copy" suppressHydrationWarning>
              © {new Date().getFullYear()}
            </p>

            <a
              href="https://instagram.com/jago_ff"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de ELEVA Consultoria"
              className="contact-stamp__ig"
            >
              <Instagram size={13} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
