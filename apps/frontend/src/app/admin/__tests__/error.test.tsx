import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@sentry/nextjs', () => ({
  captureException: vi.fn(),
}))

import AdminError from '../error'

describe('AdminError page', () => {
  const mockReset = vi.fn()

  it('should render Admin Error heading', () => {
    const error = new Error('Admin broke') as Error & { digest?: string }
    render(<AdminError error={error} reset={mockReset} />)

    expect(screen.getByText('Admin Error')).toBeInTheDocument()
  })

  it('should display error message', () => {
    const error = new Error('Admin broke') as Error & { digest?: string }
    render(<AdminError error={error} reset={mockReset} />)

    expect(screen.getByText('Admin broke')).toBeInTheDocument()
  })

  it('should call reset when clicking Retry', async () => {
    const error = new Error('Admin broke') as Error & { digest?: string }
    const user = userEvent.setup()
    render(<AdminError error={error} reset={mockReset} />)

    await user.click(screen.getByText('Retry'))
    expect(mockReset).toHaveBeenCalled()
  })

  it('should render Admin Home link', () => {
    const error = new Error('Admin broke') as Error & { digest?: string }
    render(<AdminError error={error} reset={mockReset} />)

    const link = screen.getByText('Admin Home')
    expect(link.closest('a')).toHaveAttribute('href', '/admin/products')
  })

  it('should display digest when available', () => {
    const error = Object.assign(new Error('Error'), {
      digest: 'xyz789',
    })
    render(<AdminError error={error} reset={mockReset} />)

    expect(screen.getByText(/xyz789/)).toBeInTheDocument()
  })

  it('should not display digest when not available', () => {
    const error = new Error('Error') as Error & { digest?: string }
    render(<AdminError error={error} reset={mockReset} />)

    expect(screen.queryByText(/Digest/)).not.toBeInTheDocument()
  })

  it('should report error to Sentry', async () => {
    const Sentry = await import('@sentry/nextjs')
    const error = new Error('Sentry admin test') as Error & { digest?: string }
    render(<AdminError error={error} reset={mockReset} />)

    expect(Sentry.captureException).toHaveBeenCalledWith(error)
  })
})
