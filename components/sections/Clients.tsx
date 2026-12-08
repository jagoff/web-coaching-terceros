'use client'

import { useState, useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

const tools = [
  {
    name: 'AWS',
    style: { fontWeight: 700, letterSpacing: '0.06em', fontSize: '1rem' },
  },
  {
    name: 'OpenAI',
    style: { fontWeight: 600, letterSpacing: '0.03em', fontSize: '1rem' },
  },
  {
    name: 'Anthropic',
    style: { fontWeight: 600, letterSpacing: '0.04em', fontSize: '1rem' },
  },
  {
    name: 'Google AI',
    style: { fontWeight: 600, letterSpacing: '0.03em', fontSize: '1rem' },
  },
  {
    name: 'Microsoft AI',
    style: { fontWeight: 600, letterSpacing: '0.02em', fontSize: '1rem' },
  },
  {
    name: 'Jira',
    style: { fontWeight: 600, letterSpacing: '0.03em', fontSize: '1rem' },
  },
  {
    name: 'Slack',
    style: { fontWeight: 600, letterSpacing: '0.05em', fontSize: '1rem' },
  },
  {
    name: 'Notion',
    style: { fontWeight: 600, letterSpacing: '0.04em', fontSize: '1rem' },
  },
  {
    name: 'GitHub',
    style: { fontWeight: 600, letterSpacing: '0.03em', fontSize: '1rem' },
  },
  {
    name: 'Figma',
    style: { fontWeight: 600, letterSpacing: '0.03em', fontSize: '1rem' },
  },
  {
    name: 'Linear',
    style: { fontWeight: 700, letterSpacing: '0.04em', fontSize: '1rem' },
  },
]

// Duplicate 4× for a seamless infinite loop with no visible gap
const track = [...tools, ...tools, ...tools, ...tools]

export default function Clients() {
  const { language } = useLanguage()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Use consistent text during SSR and hydration
  const labelText = mounted
    ? language === 'es'
      ? 'Stack tecnológico'
      : 'Tech Stack'
    : 'Stack tecnológico'

  return (
    <section
      id="clientes"
      aria-label={language === 'es' ? 'Stack tecnológico' : 'Tech Stack'}
      style={{
        padding: 'clamp(2.5rem, 5vw, 3.5rem) 0',
        borderTop: '1px solid var(--hairline)',
        borderBottom: '1px solid var(--hairline)',
        overflow: 'hidden',
      }}
    >
      {/* Kicker */}
      <div className="editorial-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="col-span-12">
          <p className="kicker">
            <span className="kicker__num">01</span> {labelText}
          </p>
        </div>
      </div>
      <hr className="rule" style={{ marginBottom: 'clamp(1.5rem, 4vw, 2.5rem)' }} />

      {/* Marquee track */}
      <div className="relative w-full" style={{ overflow: 'hidden' }}>
        {/* Left fade */}
        <div
          className="absolute left-0 top-0 bottom-0 z-10 pointer-events-none"
          style={{
            width: 'clamp(40px, 8vw, 80px)',
            background: 'linear-gradient(to right, var(--bg-primary), transparent)',
          }}
        />
        {/* Right fade */}
        <div
          className="absolute right-0 top-0 bottom-0 z-10 pointer-events-none"
          style={{
            width: 'clamp(40px, 8vw, 80px)',
            background: 'linear-gradient(to left, var(--bg-primary), transparent)',
          }}
        />

        {/* Animated strip */}
        <div
          className="flex items-center gap-0"
          style={{
            animation: 'clients-marquee 30s linear infinite',
            width: 'max-content',
          }}
          onMouseEnter={e => {
            ;(e.currentTarget as HTMLDivElement).style.animationPlayState = 'paused'
          }}
          onMouseLeave={e => {
            ;(e.currentTarget as HTMLDivElement).style.animationPlayState = 'running'
          }}
        >
          {track.map((tool, idx) => (
            <div
              key={idx}
              className="clients-marquee-item flex items-center gap-0 flex-shrink-0"
              style={{ padding: '0 clamp(2rem, 5vw, 3.5rem)' }}
            >
              <span className="clients-marquee-logo select-none whitespace-nowrap" style={tool.style}>
                {tool.name}
              </span>
              {/* Dot separator */}
              <span
                className="ml-[clamp(2rem,5vw,3.5rem)]"
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  background: 'var(--hairline)',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
