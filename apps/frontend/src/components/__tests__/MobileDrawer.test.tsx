import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'NAV.HOME': 'Home',
        'NAV.PRODUCTS': 'Products',
        'NAV.CART': 'Cart',
        'NAV.LOGIN': 'Login',
        'NAV.LOGOUT': 'Logout',
        'NAV.ADMIN_PANEL': 'Admin Panel',
      }
      return translations[key] || key
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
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

vi.mock('@/i18n', () => ({
  SUPPORTED_LANGUAGES: ['zh-TW', 'en', 'ja'] as const,
  LANGUAGE_NAMES: {
    'zh-TW': '繁體中文',
    en: 'English',
    ja: '日本語',
  },
}))

const mockLogout = vi.fn()

let mockAuthState: {
  user: {
    id: string
    email: string
    name: string
    image: string | null
    role: 'USER' | 'ADMIN'
  } | null
  isAuthenticated: boolean
  loading: boolean
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthState,
}))

import MobileDrawer from '../MobileDrawer'

describe('MobileDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthState = {
      user: null,
      isAuthenticated: false,
      loading: false,
      loginWithGoogle: vi.fn(),
      logout: mockLogout,
    }
  })

  it('should not render content when closed', () => {
    render(<MobileDrawer open={false} onClose={vi.fn()} />)

    // When closed, the drawer content should not be visible
    expect(screen.queryByText('Home')).not.toBeInTheDocument()
  })

  it('should render navigation links when open (unauthenticated)', () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />)

    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Products')).toBeInTheDocument()
    expect(screen.getByText('Cart')).toBeInTheDocument()
    expect(screen.getByText('Login')).toBeInTheDocument()
  })

  it('should not show logout when unauthenticated', () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />)

    expect(screen.queryByText('Logout')).not.toBeInTheDocument()
  })

  describe('when authenticated', () => {
    beforeEach(() => {
      mockAuthState = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          image: null,
          role: 'USER',
        },
        isAuthenticated: true,
        loading: false,
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
      }
    })

    it('should show user info when authenticated', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      expect(screen.getByText('Test User')).toBeInTheDocument()
      expect(screen.getByText('test@example.com')).toBeInTheDocument()
    })

    it('should show logout button when authenticated', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      expect(screen.getByText('Logout')).toBeInTheDocument()
    })

    it('should not show login when authenticated', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      expect(screen.queryByText('Login')).not.toBeInTheDocument()
    })

    it('should not show admin panel for regular users', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument()
    })

    it('should call onClose and logout when clicking logout', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()
      render(<MobileDrawer open={true} onClose={onClose} />)

      await user.click(screen.getByText('Logout'))
      expect(onClose).toHaveBeenCalled()
      expect(mockLogout).toHaveBeenCalled()
    })

    it('should call onClose when clicking a nav link', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()
      render(<MobileDrawer open={true} onClose={onClose} />)

      await user.click(screen.getByText('Products'))
      expect(onClose).toHaveBeenCalled()
    })
  })

  describe('when authenticated as admin', () => {
    beforeEach(() => {
      mockAuthState = {
        user: {
          id: 'admin-1',
          email: 'castle2668@gmail.com',
          name: 'Admin',
          image: null,
          role: 'ADMIN',
        },
        isAuthenticated: true,
        loading: false,
        loginWithGoogle: vi.fn(),
        logout: mockLogout,
      }
    })

    it('should show admin panel link for admin users', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      expect(screen.getByText('Admin Panel')).toBeInTheDocument()
    })
  })

  describe('language switcher', () => {
    it('should render language options', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      // The language section should show the current language name
      expect(screen.getByText('English')).toBeInTheDocument()
    })

    it('should expand language options when clicking language button', async () => {
      const user = userEvent.setup()
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      // Click the language button to expand
      await user.click(screen.getByText('English'))

      // After expanding, all language options should be visible
      expect(screen.getByText('繁體中文')).toBeInTheDocument()
      expect(screen.getByText('日本語')).toBeInTheDocument()
    })
  })
})
