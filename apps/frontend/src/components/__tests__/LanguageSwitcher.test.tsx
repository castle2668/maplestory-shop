import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const mockChangeLanguage = vi.fn()

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: mockChangeLanguage },
  }),
}))

vi.mock('@/i18n', () => ({
  SUPPORTED_LANGUAGES: ['zh-TW', 'en', 'ja'],
  LANGUAGE_NAMES: {
    'zh-TW': '繁體中文',
    en: 'English',
    ja: '日本語',
  },
}))

import LanguageSwitcher from '../LanguageSwitcher'

describe('LanguageSwitcher', () => {
  it('should render current language name', () => {
    render(<LanguageSwitcher />)

    expect(screen.getByText('English')).toBeInTheDocument()
  })

  it('should render a button trigger', () => {
    render(<LanguageSwitcher />)

    // The trigger button should contain the current language name
    const button = screen.getByText('English').closest('button')
    expect(button).toBeInTheDocument()
  })
})
