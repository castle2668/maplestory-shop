import { describe, expect, it } from 'vitest'

import { LANGUAGE_NAMES, LANGUAGE_SHORT, SUPPORTED_LANGUAGES } from '../config'

describe('i18n config', () => {
  describe('SUPPORTED_LANGUAGES', () => {
    it('should include zh-TW, en, and ja', () => {
      expect(SUPPORTED_LANGUAGES).toContain('zh-TW')
      expect(SUPPORTED_LANGUAGES).toContain('en')
      expect(SUPPORTED_LANGUAGES).toContain('ja')
    })

    it('should have exactly 3 supported languages', () => {
      expect(SUPPORTED_LANGUAGES).toHaveLength(3)
    })
  })

  describe('LANGUAGE_NAMES', () => {
    it('should have display names for all supported languages', () => {
      expect(LANGUAGE_NAMES['zh-TW']).toBe('繁體中文')
      expect(LANGUAGE_NAMES['en']).toBe('English')
      expect(LANGUAGE_NAMES['ja']).toBe('日本語')
    })
  })

  describe('LANGUAGE_SHORT', () => {
    it('should have short names for all supported languages', () => {
      expect(LANGUAGE_SHORT['zh-TW']).toBe('中')
      expect(LANGUAGE_SHORT['en']).toBe('EN')
      expect(LANGUAGE_SHORT['ja']).toBe('日')
    })
  })
})
