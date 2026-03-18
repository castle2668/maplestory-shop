import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockPush = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
  useSearchParams: () => ({
    get: () => null,
  }),
}))

const mockLoginWithGoogle = vi.fn()
const mockUpdateMessage = vi.fn()

let mockAuthState: {
  user: Record<string, unknown> | null
  loading: boolean
  loginWithGoogle: () => Promise<void>
}

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthState,
}))

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    updateMessage: mockUpdateMessage,
  }),
}))

import LoginContent from '../_components/LoginContent'

describe('LoginContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthState = {
      user: null,
      loading: false,
      loginWithGoogle: mockLoginWithGoogle,
    }
  })

  it('should render login page when not authenticated', () => {
    render(<LoginContent />)

    expect(screen.getByText('歡迎來到楓之谷商城')).toBeInTheDocument()
    expect(
      screen.getByText('登入後即可使用購物車與結帳功能'),
    ).toBeInTheDocument()
  })

  it('should render Google login button', () => {
    render(<LoginContent />)

    expect(screen.getByText('使用 Google 帳號登入')).toBeInTheDocument()
  })

  it('should call loginWithGoogle when clicking login button', async () => {
    const user = userEvent.setup()
    render(<LoginContent />)

    await user.click(screen.getByText('使用 Google 帳號登入'))
    expect(mockLoginWithGoogle).toHaveBeenCalled()
  })

  it('should return null when loading', () => {
    mockAuthState = {
      ...mockAuthState,
      loading: true,
    }

    const { container } = render(<LoginContent />)
    expect(container.firstChild).toBeNull()
  })

  it('should return null when user is already logged in', () => {
    mockAuthState = {
      user: {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test',
        role: 'USER',
      },
      loading: false,
      loginWithGoogle: mockLoginWithGoogle,
    }

    const { container } = render(<LoginContent />)
    expect(container.firstChild).toBeNull()
  })

  it('should redirect admin to admin page on login', () => {
    mockAuthState = {
      user: {
        id: 'admin-1',
        email: 'castle2668@gmail.com',
        name: 'Admin',
        role: 'ADMIN',
      },
      loading: false,
      loginWithGoogle: mockLoginWithGoogle,
    }

    render(<LoginContent />)
    expect(mockPush).toHaveBeenCalledWith('/admin/products')
  })

  it('should handle Google login failure', async () => {
    mockLoginWithGoogle.mockRejectedValue(new Error('Login failed'))

    const user = userEvent.setup()
    render(<LoginContent />)

    await user.click(screen.getByText('使用 Google 帳號登入'))
    expect(mockUpdateMessage).toHaveBeenCalledWith('Google 登入失敗', 'danger')
  })
})
