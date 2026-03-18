import { act, renderHook } from '@testing-library/react'
import { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockSignIn = vi.fn()
const mockSignOut = vi.fn()
const mockUseSession = vi.fn()

vi.mock('next-auth/react', () => ({
  signIn: (...args: unknown[]) => mockSignIn(...args),
  signOut: (...args: unknown[]) => mockSignOut(...args),
  useSession: () => mockUseSession(),
}))

import { AuthProvider, useAuth } from '../AuthContext'

const wrapper = ({ children }: { children: ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
)

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('useAuth hook', () => {
    it('should throw error when used outside provider', () => {
      mockUseSession.mockReturnValue({ data: null, status: 'unauthenticated' })

      expect(() => {
        renderHook(() => useAuth())
      }).toThrow('useAuth must be used within an AuthProvider')
    })
  })

  describe('unauthenticated state', () => {
    it('should return null user when no session', () => {
      mockUseSession.mockReturnValue({ data: null, status: 'unauthenticated' })

      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
      expect(result.current.loading).toBe(false)
    })
  })

  describe('loading state', () => {
    it('should return loading true when session is loading', () => {
      mockUseSession.mockReturnValue({ data: null, status: 'loading' })

      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current.loading).toBe(true)
      expect(result.current.user).toBeNull()
      expect(result.current.isAuthenticated).toBe(false)
    })
  })

  describe('authenticated state', () => {
    it('should return user data when session is authenticated', () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        image: 'https://avatar.jpg',
        role: 'USER' as const,
      }
      mockUseSession.mockReturnValue({
        data: { user: mockUser },
        status: 'authenticated',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current.user).toEqual(mockUser)
      expect(result.current.isAuthenticated).toBe(true)
      expect(result.current.loading).toBe(false)
    })

    it('should return admin user with ADMIN role', () => {
      const mockUser = {
        id: 'admin-1',
        email: 'castle2668@gmail.com',
        name: 'Admin',
        image: null,
        role: 'ADMIN' as const,
      }
      mockUseSession.mockReturnValue({
        data: { user: mockUser },
        status: 'authenticated',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current.user?.role).toBe('ADMIN')
      expect(result.current.isAuthenticated).toBe(true)
    })
  })

  describe('loginWithGoogle', () => {
    it('should call signIn with google provider', async () => {
      mockUseSession.mockReturnValue({ data: null, status: 'unauthenticated' })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await act(async () => {
        await result.current.loginWithGoogle()
      })

      expect(mockSignIn).toHaveBeenCalledWith('google', { callbackUrl: '/' })
    })
  })

  describe('logout', () => {
    it('should call signOut with callbackUrl', async () => {
      mockUseSession.mockReturnValue({
        data: {
          user: {
            id: '1',
            email: 'test@example.com',
            name: 'Test',
            role: 'USER',
          },
        },
        status: 'authenticated',
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      await act(async () => {
        await result.current.logout()
      })

      expect(mockSignOut).toHaveBeenCalledWith({ callbackUrl: '/' })
    })
  })
})
