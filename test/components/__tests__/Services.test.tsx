import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeAll } from 'vitest'
import Services from '@/components/sections/Services'
import { translations } from '@/lib/translations'

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'es', t: translations.es }),
}))

beforeAll(() => {
  // framer-motion's useInView needs IntersectionObserver, which jsdom lacks
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
})

const services = translations.es.services

describe('Services benefits toggle (mobile)', () => {
  it('renders one collapsed toggle per service with its benefit count', () => {
    render(<Services />)

    const toggles = screen.getAllByRole('button', { name: /Ver qué incluye/ })
    expect(toggles).toHaveLength(3)
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'false')
    expect(toggles[0]).toHaveTextContent(`(${services.items.liderazgo.benefits.length})`)
  })

  it('keeps benefits in the DOM while collapsed (SEO)', () => {
    render(<Services />)

    expect(screen.getByText(services.items.liderazgo.benefits[0])).toBeInTheDocument()
  })

  it('opens one list at a time and closes it on second tap', () => {
    render(<Services />)
    const [first, second] = screen.getAllByRole('button', { name: /Ver qué incluye/ })
    const firstList = document.getElementById(first.getAttribute('aria-controls')!)!

    fireEvent.click(first)
    expect(first).toHaveAttribute('aria-expanded', 'true')
    expect(first).toHaveTextContent(services.hideIncludes)
    expect(firstList).toHaveClass('is-open')

    fireEvent.click(second)
    expect(first).toHaveAttribute('aria-expanded', 'false')
    expect(firstList).not.toHaveClass('is-open')

    fireEvent.click(second)
    expect(second).toHaveAttribute('aria-expanded', 'false')
  })
})
