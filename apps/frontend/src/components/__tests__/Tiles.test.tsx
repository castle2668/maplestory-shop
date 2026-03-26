import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Tiles from '../Tiles'

describe('Tiles', () => {
  it('should render copyright text', () => {
    render(<Tiles />)

    expect(screen.getByText(/Copyright/)).toBeInTheDocument()
  })

  it('should render author link', () => {
    render(<Tiles />)

    const authorLink = screen.getByText('Sean Huang')
    expect(authorLink).toBeInTheDocument()
    expect(authorLink.closest('a')).toHaveAttribute(
      'href',
      'https://github.com/castle2668',
    )
    expect(authorLink.closest('a')).toHaveAttribute('target', '_blank')
    expect(authorLink.closest('a')).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    )
  })

  it('should render Nexon attribution', () => {
    render(<Tiles />)

    expect(
      screen.getByText(
        /All images and other contents related to MapleStory are the property of/,
      ),
    ).toBeInTheDocument()
  })
})
