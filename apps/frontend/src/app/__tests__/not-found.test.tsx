import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'ERROR.PAGE_NOT_FOUND': 'Page Not Found',
        'ERROR.PAGE_NOT_FOUND_DESC':
          'The page you are looking for does not exist or has been removed',
        'NAV.HOME': 'Home',
      }
      return translations[key] || key
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode
    href: string
  }) => <a href={href}>{children}</a>,
}))

import NotFound from '../not-found'

describe('NotFound page', () => {
  it('should render 404 heading', () => {
    render(<NotFound />)

    expect(screen.getByText('404')).toBeInTheDocument()
  })

  it('should render error messages', () => {
    render(<NotFound />)

    expect(screen.getByText('Page Not Found')).toBeInTheDocument()
    expect(
      screen.getByText(
        'The page you are looking for does not exist or has been removed',
      ),
    ).toBeInTheDocument()
  })

  it('should render home link', () => {
    render(<NotFound />)

    const homeLink = screen.getByText('Home')
    expect(homeLink.closest('a')).toHaveAttribute('href', '/')
  })
})
