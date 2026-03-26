import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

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

import Footer from '../Footer'

describe('Footer', () => {
  it('should render footer element', () => {
    render(<Footer />)
    const footer = document.querySelector('footer')
    expect(footer).toBeInTheDocument()
  })

  it('should render character images', () => {
    render(<Footer />)

    // Images have empty alt text, so they are presentational (no "img" role)
    // Query them directly by tag name
    const images = document.querySelectorAll('img')
    expect(images.length).toBeGreaterThan(0)
  })

  it('should render the Tiles component content', () => {
    render(<Footer />)

    expect(screen.getByText(/Sean Huang/)).toBeInTheDocument()
  })
})
