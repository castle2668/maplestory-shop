import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createNextLinkMock } from '@/__tests__/helpers/mocks'

const { mockPush, mockLogout, mockUpdateMessage } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockLogout: vi.fn(),
  mockUpdateMessage: vi.fn(),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const t: Record<string, string> = {
        'ADMIN.NAV.PRODUCTS': 'Products',
        'ADMIN.NAV.ORDERS': 'Orders',
        'ADMIN.NAV.COUPONS': 'Coupons',
        'ADMIN.NAV.LOGOUT': 'Logout',
        'ADMIN.NAV.LOGOUT_SUCCESS': 'Logged out successfully',
      }
      return t[key] || key
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/products',
  useRouter: () => ({ push: mockPush, replace: vi.fn(), back: vi.fn() }),
}))
vi.mock('next/link', () => createNextLinkMock())

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ logout: mockLogout }),
}))

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({ updateMessage: mockUpdateMessage }),
}))

import AdminNavbar from '../admin/Navbar'

describe('AdminNavbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render admin navigation links', () => {
    render(<AdminNavbar />)

    expect(screen.getAllByText('Products').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Orders').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Coupons').length).toBeGreaterThanOrEqual(1)
  })

  it('should render logo link', () => {
    render(<AdminNavbar />)

    const logoLink = screen.getByText('MapleStory')
    expect(logoLink).toBeInTheDocument()
    expect(logoLink.closest('a')).toHaveAttribute('href', '/')
  })

  it('should render logout button', () => {
    render(<AdminNavbar />)
    expect(screen.getAllByText('Logout').length).toBeGreaterThanOrEqual(1)
  })

  it('should call logout and navigate when clicking logout', async () => {
    const user = userEvent.setup()
    render(<AdminNavbar />)

    const logoutButtons = screen.getAllByText('Logout')
    await user.click(logoutButtons[0])

    expect(mockLogout).toHaveBeenCalled()
    expect(mockUpdateMessage).toHaveBeenCalledWith(
      'Logged out successfully',
      'success',
    )
    expect(mockPush).toHaveBeenCalledWith('/login')
  })

  it('should render mobile menu button', () => {
    render(<AdminNavbar />)
    expect(screen.getByLabelText('open drawer')).toBeInTheDocument()
  })
})
