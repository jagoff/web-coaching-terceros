'use client'

import React from 'react'
import { Instagram } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import NoSSR from '@/components/NoSSR'

export default function Footer() {
  const { t, language } = useLanguage()

  const navLinks = [
    { label: t.footer.navLinks.sobreMi, href: '/sobre-mi' },
    { label: t.footer.navLinks.servicios, href: '/servicios' },
    { label: t.footer.navLinks.testimonios, href: '/testimonios' },
    { label: t.footer.navLinks.precios, href: '/precios' },
    { label: t.footer.navLinks.preguntasFrecuentes, href: '/faq' },
  ]

  const fallbackLinks = [
    { label: 'Sobre Mí', href: '/sobre-mi' },
    { label: 'Servicios', href: '/servicios' },
    { label: 'Testimonios', href: '/testimonios' },
    { label: 'Precios', href: '/precios' },
    { label: 'Preguntas Frecuentes', href: '/faq' },
  ]

  return (
    <footer
      role="contentinfo"
      className="site-footer"
    >
      <div
        className="container flex flex-col sm:flex-row items-center justify-end gap-4"
        suppressHydrationWarning
      >
        {/* Nav links — hidden on small mobile, row on sm+ */}
        <nav aria-label="Footer navigation" className="order-2 sm:order-1">
          <ul className="hidden sm:flex items-center gap-5 flex-wrap justify-center">
            <NoSSR
              fallback={fallbackLinks.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs transition-colors duration-200 footer-link"
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            >
              {navLinks.map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs transition-colors duration-200 footer-link"
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </NoSSR>
          </ul>
        </nav>

        {/* Right: Logo + Instagram + copyright */}
        <div className="flex items-center gap-3 flex-shrink-0 order-1 sm:order-2">
          {/* Logo */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span
              className="site-footer__logo"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              ELEVA
            </span>
            <span
              className="site-footer__tag"
            >
              <NoSSR fallback="CONSULTORIA">
                {language === 'es' ? 'CONSULTORIA' : 'CONSULTING'}
              </NoSSR>
            </span>
          </div>

          <span
            className="site-footer__copy"
            suppressHydrationWarning
          >
            © 2026
          </span>

          <a
            href="https://instagram.com/ferf.coach"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de ELEVA Consultoria"
            className="site-footer__ig"
          >
            <Instagram size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}
