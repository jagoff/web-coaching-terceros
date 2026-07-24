import { describe, it, expect } from 'vitest'
import { contrastRatio } from '../contrast'
import { lightPalette, darkPalette, type ThemePalette } from '../palette'

describe('contrastRatio', () => {
  it('negro sobre blanco ≈ 21', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
  })
  it('mismo color = 1', () => {
    expect(contrastRatio('#123456', '#123456')).toBeCloseTo(1, 5)
  })
})

const checkAA = (p: ThemePalette, name: string) => {
  describe(`paleta ${name} cumple AA`, () => {
    it('ink sobre bg ≥ 4.5', () => expect(contrastRatio(p.ink, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('secondary sobre bg ≥ 4.5', () => expect(contrastRatio(p.textSecondary, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('muted sobre bg ≥ 4.5', () => expect(contrastRatio(p.textMuted, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('accent sobre bg ≥ 4.5', () => expect(contrastRatio(p.accent, p.bg)).toBeGreaterThanOrEqual(4.5))
    it('ink sobre surface ≥ 4.5', () => expect(contrastRatio(p.ink, p.surface)).toBeGreaterThanOrEqual(4.5))
  })
}
checkAA(lightPalette, 'light')
checkAA(darkPalette, 'dark')
