import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/image', () => ({
  default: ({
    alt,
    src,
    ...props
  }: {
    alt: string
    src: string
    [key: string]: unknown
    // eslint-disable-next-line @next/next/no-img-element
  }) => <img alt={alt} src={src} {...props} />,
}))

let mockIsLoading = false

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    state: {
      isLoading: mockIsLoading,
    },
  }),
}))

import LoadingOverlay from '../shared/LoadingOverlay'

describe('LoadingOverlay', () => {
  beforeEach(() => {
    mockIsLoading = false
  })

  it('should return null when not loading', () => {
    mockIsLoading = false
    const { container } = render(<LoadingOverlay />)
    expect(container.firstChild).toBeNull()
  })

  it('should render loading overlay when loading', () => {
    mockIsLoading = true
    render(<LoadingOverlay />)

    const img = screen.getByAltText('Loading')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', '/images/GIFs/KingSlime.gif')
  })

  it('should have fixed positioning with z-index overlay', () => {
    mockIsLoading = true
    const { container } = render(<LoadingOverlay />)

    const overlay = container.firstChild as HTMLElement
    expect(overlay).toHaveClass('fixed')
    expect(overlay).toHaveClass('inset-0')
  })
})
