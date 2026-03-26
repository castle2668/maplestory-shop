import { vi } from 'vitest'

/**
 * Creates a mock for react-i18next useTranslation hook.
 * Pass custom translations to override the default key-passthrough behavior.
 */
export function createI18nMock(translations: Record<string, string> = {}) {
  return {
    useTranslation: () => ({
      t: (key: string) => translations[key] || key,
      i18n: { language: 'en', changeLanguage: vi.fn() },
    }),
  }
}

/**
 * Creates a mock for next/link component.
 */
export function createNextLinkMock() {
  return {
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
  }
}

/**
 * Creates a mock for next/navigation hooks.
 */
export function createNextNavigationMock(
  pathname = '/',
  router?: Partial<{
    push: ReturnType<typeof vi.fn>
    replace: ReturnType<typeof vi.fn>
    back: ReturnType<typeof vi.fn>
  }>,
) {
  return {
    usePathname: () => pathname,
    useRouter: () => ({
      push: router?.push || vi.fn(),
      replace: router?.replace || vi.fn(),
      back: router?.back || vi.fn(),
    }),
  }
}

/**
 * Creates a mock for next/image component.
 */
export function createNextImageMock() {
  return {
    default: ({
      alt,
      src,
      ...props
    }: {
      alt: string
      src: string
      [key: string]: unknown
      // eslint-disable-next-line @next/next/no-img-element
    }) => <img alt={alt} src={src} {...props} />,
  }
}

/** Common auth state shape for mocking AuthContext */
export interface MockAuthState {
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

/** Creates default unauthenticated auth state */
export function createMockAuthState(
  overrides?: Partial<MockAuthState>,
): MockAuthState {
  return {
    user: null,
    isAuthenticated: false,
    loading: false,
    loginWithGoogle: vi.fn(),
    logout: vi.fn(),
    ...overrides,
  }
}

/** Creates a mock for @/i18n module */
export function createI18nModuleMock() {
  return {
    SUPPORTED_LANGUAGES: ['zh-TW', 'en', 'ja'] as const,
    LANGUAGE_NAMES: {
      'zh-TW': '繁體中文',
      en: 'English',
      ja: '日本語',
    },
  }
}

/** Common translation maps for reuse across tests */
export const NAV_TRANSLATIONS: Record<string, string> = {
  'NAV.HOME': 'Home',
  'NAV.PRODUCTS': 'Products',
  'NAV.CART': 'Cart',
  'NAV.LOGIN': 'Login',
  'NAV.LOGOUT': 'Logout',
  'NAV.ADMIN_PANEL': 'Admin Panel',
}

/** Common user fixtures */
export const MOCK_USER = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  image: null as string | null,
  role: 'USER' as const,
}

export const MOCK_ADMIN = {
  id: 'admin-1',
  email: 'castle2668@gmail.com',
  name: 'Admin',
  image: null as string | null,
  role: 'ADMIN' as const,
}
