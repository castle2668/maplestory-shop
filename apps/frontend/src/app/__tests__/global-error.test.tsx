import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@sentry/nextjs', () => ({
  captureException: vi.fn(),
}))

import GlobalError from '../global-error'

describe('GlobalError page', () => {
  const mockError = new Error('Test error') as Error & { digest?: string }
  const mockReset = vi.fn()

  it('should render error message', () => {
    render(<GlobalError error={mockError} reset={mockReset} />)

    expect(screen.getByText('發生錯誤')).toBeInTheDocument()
  })

  it('should render retry button', () => {
    render(<GlobalError error={mockError} reset={mockReset} />)

    expect(screen.getByText('重試')).toBeInTheDocument()
  })

  it('should call reset when clicking retry', async () => {
    const user = userEvent.setup()
    render(<GlobalError error={mockError} reset={mockReset} />)

    await user.click(screen.getByText('重試'))
    expect(mockReset).toHaveBeenCalled()
  })

  it('should report error to Sentry', async () => {
    const Sentry = await import('@sentry/nextjs')
    render(<GlobalError error={mockError} reset={mockReset} />)

    expect(Sentry.captureException).toHaveBeenCalledWith(mockError)
  })
})
