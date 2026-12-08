'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { blurUp } from '@/lib/animations'
import { useLanguage } from '@/contexts/LanguageContext'
import { haptics } from '@/lib/haptics'

const testimonialsES = [
  {
    id: 1,
    quote:
      "Lo que más me impactó fue que Fernando no llegó con soluciones pre-armadas. Primero escuchó, observó nuestras reuniones, y recién entonces dijo: 'Veo que el problema no es técnico, es de comunicación'. En dos semanas nuestras daily meetings pasaron de 45 minutos a 15. Los devs empezaron a hablar entre ellos. Fue un cambio evidente.",
    name: 'Valentin Rios',
    role: 'Software Engineer',
    company: '',
    date: 'Marzo 2026',
    initials: 'VR',
    avatarBg: 'linear-gradient(135deg, #0f766e, #14b8a6)',
  },
  {
    id: 2,
    quote:
      "En nuestra primera reunión, Fernando me dijo: 'Pará, no me digas lo que querés construir, decime qué problema estás resolviendo'. Nadie me había hecho esa pregunta antes. Empezamos a definir user stories reales, estimar con puntos, y de repente el cliente dejó de cambiar el alcance cada dos días. Por primera vez en meses supe qué teníamos que hacer mañana.",
    name: 'George Nicolaou',
    role: 'Project Manager',
    company: '',
    date: 'Febrero 2026',
    initials: 'GN',
    avatarBg: 'linear-gradient(135deg, #7c2d12, #ea580c)',
  },
  {
    id: 3,
    quote:
      "Yo era dev junior y me tocaba hacer tareas sin entender el porqué. Fernando implementó retrospectivas cada dos semanas. La primera fue incómoda, nadie hablaba. Para la tercera, el más silencioso del equipo dijo: '¿Por qué no automatizamos este deploy que nos lleva 4 horas?'. Hoy lo hacemos en 5 minutos. Aprendí que mi opinión servía.",
    name: 'Gabriel Yesuron',
    role: 'Software Developer',
    company: '',
    date: 'Enero 2026',
    initials: 'GY',
    avatarBg: 'linear-gradient(135deg, #134e4a, #14b8a6)',
  },
]

const testimonialsEN = [
  {
    id: 1,
    quote:
      "What impressed me most was that Fernando didn't come with pre-made solutions. First he listened, observed our meetings, and only then said: 'I see the problem isn't technical, it's communication'. In two weeks our daily meetings went from 45 minutes to 15. The devs started talking to each other. It was a noticeable change.",
    name: 'Valentin Rios',
    role: 'Software Engineer',
    company: '',
    date: 'March 2026',
    initials: 'VR',
    avatarBg: 'linear-gradient(135deg, #0f766e, #14b8a6)',
  },
  {
    id: 2,
    quote:
      "In our first meeting, Fernando told me: 'Stop, don't tell me what you want to build, tell me what problem you're solving'. No one had ever asked me that question before. We started defining real user stories, estimating with points, and suddenly the client stopped changing scope every two days. For the first time in months I knew what we had to do tomorrow.",
    name: 'George Nicolaou',
    role: 'Project Manager',
    company: '',
    date: 'February 2026',
    initials: 'GN',
    avatarBg: 'linear-gradient(135deg, #7c2d12, #ea580c)',
  },
  {
    id: 3,
    quote:
      "I was a junior dev and had to do tasks without understanding why. Fernando implemented retrospectives every two weeks. The first one was uncomfortable, nobody spoke. By the third, the quietest person on the team said: 'Why don't we automate this deploy that takes us 4 hours?'. Today we do it in 5 minutes. I learned that my opinion mattered.",
    name: 'Gabriel Yesuron',
    role: 'Software Developer',
    company: '',
    date: 'January 2026',
    initials: 'GY',
    avatarBg: 'linear-gradient(135deg, #134e4a, #14b8a6)',
  },
]

export default function TestimonialsSimple() {
  const { language, t } = useLanguage()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  // Same text during SSR and hydration; switch to the real language once mounted
  const kickerLabel = mounted && language === 'en' ? 'Testimonials' : 'Testimonios'

  const testimonials = useMemo(
    () => (language === 'es' ? testimonialsES : testimonialsEN),
    [language]
  )

  // Handle hash scrolling for "titulo-testimonios"
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '')
      if (hash === 'titulo-testimonios') {
        const element = document.getElementById('titulo-testimonios')
        if (element) {
          // Small delay to ensure page is loaded
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 100)
        }
      }
    }
  }, [])

  const currentTestimonial = useMemo(() => testimonials[currentIndex], [testimonials, currentIndex])

  const goToPrevious = useCallback(() => {
    haptics.light()
    setCurrentIndex(prev => (prev === 0 ? testimonials.length - 1 : prev - 1))
  }, [testimonials.length])

  const goToNext = useCallback(() => {
    haptics.light()
    setCurrentIndex(prev => (prev === testimonials.length - 1 ? 0 : prev + 1))
  }, [testimonials.length])

  const handleDragEnd = useCallback(
    (event: PointerEvent, info: PanInfo) => {
      const swipeThreshold = 50

      if (info.offset.x > swipeThreshold) {
        goToPrevious()
      } else if (info.offset.x < -swipeThreshold) {
        goToNext()
      }
    },
    [goToPrevious, goToNext]
  )

  return (
    <section id="testimonios" className="section section-dark testimonials-section">
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">07</span> {kickerLabel}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(2rem, 5vw, 3rem)' }} />

      {/* Heading */}
      <div className="editorial-grid" style={{ marginBottom: 'clamp(2rem, 5vw, 3.5rem)' }}>
        <motion.h2
          id="titulo-testimonios"
          variants={blurUp}
          initial="hidden"
          animate="visible"
          className="heading-xl col-span-8"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          <span className="text-gradient" suppressHydrationWarning>
            {t.testimonials.title}
          </span>
        </motion.h2>
      </div>

      {/* Quote (8 cols) + attribution & controls (4 cols) */}
      <div className="editorial-grid testimonials-grid">
        <motion.figure
          key={currentIndex}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className="testimonial-card col-span-8 cursor-grab active:cursor-grabbing"
        >
          <blockquote suppressHydrationWarning>
            <p className="testimonial-quote heading-lg" suppressHydrationWarning>
              {currentTestimonial.quote}
            </p>
          </blockquote>
        </motion.figure>

        <aside className="testimonial-meta col-span-4">
          <div className="testimonial-stars" role="img" aria-label="4 / 5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={18}
                fill={i < 4 ? 'currentColor' : 'none'}
                style={{ color: 'var(--accent)', flexShrink: 0 }}
                aria-hidden="true"
              />
            ))}
          </div>

          <div suppressHydrationWarning>
            <p className="testimonial-meta__name" suppressHydrationWarning>
              {currentTestimonial.name}
            </p>
            <p className="eyebrow" suppressHydrationWarning>
              {currentTestimonial.role}
            </p>
            <p className="testimonial-meta__company" suppressHydrationWarning>
              {currentTestimonial.company}
            </p>
          </div>

          <div className="testimonial-controls">
            <button
              onClick={goToPrevious}
              className="testimonial-nav"
              aria-label="Previous testimonial"
              suppressHydrationWarning
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>

            <div className="flex gap-2">
              {testimonials.map((testimonial, index) => (
                <button
                  key={`testimonial-dot-${testimonial.name}-${index}`}
                  onClick={() => setCurrentIndex(index)}
                  className="testimonial-dot"
                  aria-current={index === currentIndex}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={goToNext}
              className="testimonial-nav"
              aria-label="Next testimonial"
              suppressHydrationWarning
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
