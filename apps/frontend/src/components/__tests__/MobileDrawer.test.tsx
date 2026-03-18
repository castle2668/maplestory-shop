import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createI18nModuleMock,
  createMockAuthState,
  createNextLinkMock,
  createNextNavigationMock,
  type MockAuthState,
} from '@/__tests__/helpers/mocks'

const NAV_TRANSLATIONS: Record<string, string> = {
  'NAV.HOME': 'Home',
  'NAV.PRODUCTS': 'Products',
  'NAV.CART': 'Cart',
  'NAV.LOGIN': 'Login',
  'NAV.LOGOUT': 'Logout',
  'NAV.ADMIN_PANEL': 'Admin Panel',
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => NAV_TRANSLATIONS[key] || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('next/navigation', () => createNextNavigationMock())
vi.mock('next/link', () => createNextLinkMock())
vi.mock('@/i18n', () => createI18nModuleMock())

const mockLogout = vi.fn()
let mockAuthState: MockAuthState

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthState,
}))

import MobileDrawer from '../MobileDrawer'

describe('MobileDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthState = createMockAuthState({ logout: mockLogout })
  })

  it('should not render content when closed', () => {
    render(<MobileDrawer open={false} onClose={vi.fn()} />)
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
      mockAuthState = createMockAuthState({
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          image: null,
          role: 'USER',
        },
        isAuthenticated: true,
        logout: mockLogout,
      })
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
      mockAuthState = createMockAuthState({
        user: {
          id: 'admin-1',
          email: 'castle2668@gmail.com',
          name: 'Admin',
          image: null,
          role: 'ADMIN',
        },
        isAuthenticated: true,
        logout: mockLogout,
      })
    })

    it('should show admin panel link for admin users', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)
      expect(screen.getByText('Admin Panel')).toBeInTheDocument()
    })
  })

  describe('language switcher', () => {
    it('should render language options', () => {
      render(<MobileDrawer open={true} onClose={vi.fn()} />)
      expect(screen.getByText('English')).toBeInTheDocument()
    })

    it('should expand language options when clicking language button', async () => {
      const user = userEvent.setup()
      render(<MobileDrawer open={true} onClose={vi.fn()} />)

      await user.click(screen.getByText('English'))

      expect(screen.getByText('繁體中文')).toBeInTheDocument()
      expect(screen.getByText('日本語')).toBeInTheDocument()
    })
  })
})
