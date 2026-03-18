import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@sentry/nextjs', () => ({
  captureException: vi.fn(),
}))

import MainError from '../error'

describe('MainError page', () => {
  const mockReset = vi.fn()

  it('should render error heading', () => {
    const error = new Error('Something broke') as Error & { digest?: string }
    render(<MainError error={error} reset={mockReset} />)

    expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
  })

  it('should render description text', () => {
    const error = new Error('Something broke') as Error & { digest?: string }
    render(<MainError error={error} reset={mockReset} />)

    expect(
      screen.getByText(/An unexpected error occurred while loading this page/),
    ).toBeInTheDocument()
  })

  it('should render Try Again button', async () => {
    const error = new Error('Something broke') as Error & { digest?: string }
    const user = userEvent.setup()
    render(<MainError error={error} reset={mockReset} />)

    await user.click(screen.getByText('Try Again'))
    expect(mockReset).toHaveBeenCalled()
  })

  it('should render Back to Home link', () => {
    const error = new Error('Something broke') as Error & { digest?: string }
    render(<MainError error={error} reset={mockReset} />)

    const link = screen.getByText('Back to Home')
    expect(link.closest('a')).toHaveAttribute('href', '/')
  })

  it('should display error digest when available', () => {
    const error = Object.assign(new Error('Error'), {
      digest: 'abc123',
    })
    render(<MainError error={error} reset={mockReset} />)

    expect(screen.getByText(/abc123/)).toBeInTheDocument()
  })

  it('should not display digest when not available', () => {
    const error = new Error('Error') as Error & { digest?: string }
    render(<MainError error={error} reset={mockReset} />)

    expect(screen.queryByText(/Error ID/)).not.toBeInTheDocument()
  })

  it('should report error to Sentry', async () => {
    const Sentry = await import('@sentry/nextjs')
    const error = new Error('Sentry test') as Error & { digest?: string }
    render(<MainError error={error} reset={mockReset} />)

    expect(Sentry.captureException).toHaveBeenCalledWith(error)
  })
})
