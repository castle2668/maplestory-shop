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

import Loading from '../loading'

describe('Loading page', () => {
  it('should render loading image', () => {
    render(<Loading />)

    const img = screen.getByAltText('Loading')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', '/images/GIFs/KingSlime.gif')
  })
})
