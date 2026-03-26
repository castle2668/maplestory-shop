import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockPush = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/admin/products',
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode
    href: string
  }) => <a href={href}>{children}</a>,
}))

let mockAuthState: {
  user: Record<string, unknown> | null
  isAuthenticated: boolean
  loading: boolean
  logout: () => Promise<void>
}

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthState,
}))

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    updateMessage: vi.fn(),
  }),
}))

import AdminLayout from '../layout'

describe('AdminLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthState = {
      user: {
        id: 'admin-1',
        email: 'castle2668@gmail.com',
        name: 'Admin',
        role: 'ADMIN',
      },
      isAuthenticated: true,
      loading: false,
      logout: vi.fn(),
    }
  })

  it('should render children when authenticated', () => {
    render(
      <AdminLayout>
        <div>Admin Content</div>
      </AdminLayout>,
    )

    expect(screen.getByText('Admin Content')).toBeInTheDocument()
  })

  it('should render AdminNavbar when authenticated', () => {
    render(
      <AdminLayout>
        <div>Admin Content</div>
      </AdminLayout>,
    )

    // AdminNavbar renders MapleStory logo
    expect(screen.getByText('MapleStory')).toBeInTheDocument()
  })

  it('should show loading state while checking auth', () => {
    mockAuthState = {
      ...mockAuthState,
      loading: true,
    }

    render(
      <AdminLayout>
        <div>Admin Content</div>
      </AdminLayout>,
    )

    expect(screen.getByText('載入中...')).toBeInTheDocument()
    expect(screen.queryByText('Admin Content')).not.toBeInTheDocument()
  })

  it('should redirect to login when not authenticated', () => {
    mockAuthState = {
      user: null,
      isAuthenticated: false,
      loading: false,
      logout: vi.fn(),
    }

    render(
      <AdminLayout>
        <div>Admin Content</div>
      </AdminLayout>,
    )

    expect(mockPush).toHaveBeenCalledWith('/login')
    expect(screen.queryByText('Admin Content')).not.toBeInTheDocument()
  })
})
