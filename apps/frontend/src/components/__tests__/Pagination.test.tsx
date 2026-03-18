import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import CustomPagination from '../shared/Pagination'

describe('CustomPagination', () => {
  const defaultPagination = {
    total: 50,
    page: 1,
    totalPages: 5,
  }

  it('should render all page numbers', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination pagination={defaultPagination} onChange={onChange} />,
    )

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByText(String(i))).toBeInTheDocument()
    }
  })

  it('should highlight the current page', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 3 }}
        onChange={onChange}
      />,
    )

    const activePage = screen.getByText('3').closest('a')
    expect(activePage).toHaveAttribute('aria-current', 'page')
  })

  it('should not highlight non-active pages', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 3 }}
        onChange={onChange}
      />,
    )

    const inactivePage = screen.getByText('1').closest('a')
    expect(inactivePage).not.toHaveAttribute('aria-current')
  })

  it('should call onChange when clicking a page number', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CustomPagination pagination={defaultPagination} onChange={onChange} />,
    )

    await user.click(screen.getByText('3'))
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('should call onChange with previous page when clicking Previous', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 3 }}
        onChange={onChange}
      />,
    )

    const prevButton = screen.getByLabelText('Go to previous page')
    await user.click(prevButton)
    expect(onChange).toHaveBeenCalledWith(2)
  })

  it('should call onChange with next page when clicking Next', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 2 }}
        onChange={onChange}
      />,
    )

    const nextButton = screen.getByLabelText('Go to next page')
    await user.click(nextButton)
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('should not call onChange when clicking Previous on first page', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 1 }}
        onChange={onChange}
      />,
    )

    const prevButton = screen.getByLabelText('Go to previous page')
    // The button should have pointer-events-none, but we still test the onClick guard
    await user.click(prevButton)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('should not call onChange when clicking Next on last page', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 5 }}
        onChange={onChange}
      />,
    )

    const nextButton = screen.getByLabelText('Go to next page')
    await user.click(nextButton)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('should disable Previous button on first page', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 1 }}
        onChange={onChange}
      />,
    )

    const prevButton = screen.getByLabelText('Go to previous page')
    expect(prevButton).toHaveAttribute('aria-disabled', 'true')
  })

  it('should disable Next button on last page', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ ...defaultPagination, page: 5 }}
        onChange={onChange}
      />,
    )

    const nextButton = screen.getByLabelText('Go to next page')
    expect(nextButton).toHaveAttribute('aria-disabled', 'true')
  })

  it('should render with a single page', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination
        pagination={{ total: 5, page: 1, totalPages: 1 }}
        onChange={onChange}
      />,
    )

    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.queryByText('2')).not.toBeInTheDocument()
  })

  it('should render navigation role', () => {
    const onChange = vi.fn()
    render(
      <CustomPagination pagination={defaultPagination} onChange={onChange} />,
    )

    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })
})
