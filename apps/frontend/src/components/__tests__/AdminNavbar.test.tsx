import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockPush = vi.fn()

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'ADMIN.NAV.PRODUCTS': 'Products',
        'ADMIN.NAV.ORDERS': 'Orders',
        'ADMIN.NAV.COUPONS': 'Coupons',
        'ADMIN.NAV.LOGOUT': 'Logout',
        'ADMIN.NAV.LOGOUT_SUCCESS': 'Logged out successfully',
      }
      return translations[key] || key
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/products',
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
}))

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode
    href: string
    [key: string]: unknown
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

const mockLogout = vi.fn()
const mockUpdateMessage = vi.fn()

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    logout: mockLogout,
  }),
}))

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    updateMessage: mockUpdateMessage,
  }),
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

    // Click the desktop logout button (there are multiple - desktop nav + mobile drawer)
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
