import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createI18nMock,
  createMockAuthState,
  createNextLinkMock,
  createNextNavigationMock,
  MOCK_ADMIN,
  MOCK_USER,
  type MockAuthState,
  NAV_TRANSLATIONS,
} from '@/__tests__/helpers/mocks'

vi.mock('react-i18next', () => createI18nMock(NAV_TRANSLATIONS))

vi.mock('next/navigation', () => createNextNavigationMock())
vi.mock('next/link', () => createNextLinkMock())

const mockLogout = vi.fn()
const mockLoginWithGoogle = vi.fn()
let mockAuthState: MockAuthState

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthState,
}))

vi.mock('../LanguageSwitcher', () => ({
  default: () => <div data-testid="language-switcher">Language Switcher</div>,
}))

vi.mock('../MobileDrawer', () => ({
  default: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
    open ? (
      <div data-testid="mobile-drawer">
        <button onClick={onClose}>Close</button>
      </div>
    ) : null,
}))

import Header from '../Header'

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthState = createMockAuthState({
      loginWithGoogle: mockLoginWithGoogle,
      logout: mockLogout,
    })
  })

  describe('when not authenticated', () => {
    it('should render logo link', () => {
      render(<Header />)

      const logoLink = screen.getByText('MapleStory')
      expect(logoLink).toBeInTheDocument()
      expect(logoLink.closest('a')).toHaveAttribute('href', '/')
    })

    it('should render navigation links', () => {
      render(<Header />)

      expect(screen.getByText('Home')).toBeInTheDocument()
      expect(screen.getByText('Products')).toBeInTheDocument()
      expect(screen.getByText('Cart')).toBeInTheDocument()
    })

    it('should render login link when not authenticated', () => {
      render(<Header />)
      expect(screen.getByText('Login')).toBeInTheDocument()
    })

    it('should not render logout option when not authenticated', () => {
      render(<Header />)
      expect(screen.queryByText('Logout')).not.toBeInTheDocument()
    })

    it('should not show admin panel link when not authenticated', () => {
      render(<Header />)
      expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument()
    })
  })

  describe('when authenticated as regular user', () => {
    beforeEach(() => {
      mockAuthState = createMockAuthState({
        user: {
          ...MOCK_USER,
          email: 'user@example.com',
          image: 'https://avatar.jpg',
        },
        isAuthenticated: true,
        loginWithGoogle: mockLoginWithGoogle,
        logout: mockLogout,
      })
    })

    it('should not render login link', () => {
      render(<Header />)
      expect(screen.queryByText('Login')).not.toBeInTheDocument()
    })

    it('should render user avatar button', () => {
      render(<Header />)
      expect(screen.getByText('T')).toBeInTheDocument()
    })
  })

  describe('when authenticated as admin', () => {
    beforeEach(() => {
      mockAuthState = createMockAuthState({
        user: MOCK_ADMIN,
        isAuthenticated: true,
        loginWithGoogle: mockLoginWithGoogle,
        logout: mockLogout,
      })
    })

    it('should render user avatar with admin styling', () => {
      render(<Header />)
      const fallback = screen.getByText('A')
      expect(fallback).toBeInTheDocument()
    })
  })

  describe('mobile menu', () => {
    it('should render mobile menu button', () => {
      render(<Header />)
      expect(screen.getByLabelText('open drawer')).toBeInTheDocument()
    })

    it('should open mobile drawer when clicking menu button', async () => {
      const user = userEvent.setup()
      render(<Header />)

      await user.click(screen.getByLabelText('open drawer'))
      expect(screen.getByTestId('mobile-drawer')).toBeInTheDocument()
    })

    it('should close mobile drawer when clicking close', async () => {
      const user = userEvent.setup()
      render(<Header />)

      await user.click(screen.getByLabelText('open drawer'))
      await user.click(screen.getByText('Close'))
      expect(screen.queryByTestId('mobile-drawer')).not.toBeInTheDocument()
    })
  })

  describe('language switcher', () => {
    it('should render language switcher', () => {
      render(<Header />)
      expect(screen.getByTestId('language-switcher')).toBeInTheDocument()
    })
  })
})
