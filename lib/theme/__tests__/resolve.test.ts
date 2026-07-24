import { describe, it, expect } from 'vitest'
import { resolveTheme } from '../resolve'

describe('resolveTheme', () => {
  it('stored explícito gana sobre el sistema', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
  it('sin preferencia guardada cae al sistema', () => {
    expect(resolveTheme(null, true)).toBe('dark')
    expect(resolveTheme(null, false)).toBe('light')
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })
  it('valor inválido cae al sistema', () => {
    expect(resolveTheme('banana', false)).toBe('light')
  })
})
