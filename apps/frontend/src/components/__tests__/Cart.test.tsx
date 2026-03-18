import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'CART.DIALOG_TITLE': 'Cart',
        'CART.EMPTY_DIALOG': 'Your cart is empty!',
        'CART.EMPTY_DIALOG_SUBTITLE': 'Go check out our products',
        'CART.GO_SHOPPING': 'Go Shopping',
        'CART.CONTINUE_SHOPPING': 'Continue Shopping',
        'CART.CHECKOUT': 'Checkout',
        'CART.PRODUCT_NAME': 'Product Name',
        'CART.QUANTITY': 'Quantity',
        'CART.SUBTOTAL': 'Subtotal',
        'CART.TOTAL': 'Total',
        'CART.COUPON_PLACEHOLDER': 'Enter coupon code',
        'CART.APPLY_COUPON': 'Apply Coupon',
        'CART.DISCOUNT_PRICE': 'Discounted Price',
        'CART.COUPON_APPLIED': 'Coupon Applied',
        'CART.DISCOUNT': 'Discount',
      }
      return translations[key] || key
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

const mockPush = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/',
}))

vi.mock('next/image', () => ({
  default: ({
    alt,
    src,
    ...props
  }: {
    alt: string
    src: string
    [key: string]: unknown
  }) => <img alt={alt} src={src} {...props} />,
}))

let mockAuthState: {
  user: Record<string, unknown> | null
  isAuthenticated: boolean
  loading: boolean
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}

let mockGlobalState: {
  state: {
    isLoading: boolean
    cart: {
      items: Array<{
        id: string
        productId: string
        quantity: number
        finalTotal: number
        product: {
          id: string
          title: string
          imageUrl: string
          price: number
        }
      }>
      total: number
      finalTotal: number
      coupon: { code: string; title: string; percent: number } | null
    }
  }
  removeCart: ReturnType<typeof vi.fn>
  addCouponCode: ReturnType<typeof vi.fn>
  updateQty: ReturnType<typeof vi.fn>
  updateQtyBySelect: ReturnType<typeof vi.fn>
}

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockAuthState,
}))

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => mockGlobalState,
}))

import Cart from '../Cart'

describe('Cart', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthState = {
      user: null,
      isAuthenticated: false,
      loading: false,
      loginWithGoogle: vi.fn(),
      logout: vi.fn(),
    }
    mockGlobalState = {
      state: {
        isLoading: false,
        cart: {
          items: [],
          total: 0,
          finalTotal: 0,
          coupon: null,
        },
      },
      removeCart: vi.fn(),
      addCouponCode: vi.fn(),
      updateQty: vi.fn(),
      updateQtyBySelect: vi.fn(),
    }
  })

  it('should render the cart button', () => {
    render(<Cart />)

    expect(screen.getByLabelText('cart')).toBeInTheDocument()
  })

  it('should open dialog when clicking cart button', async () => {
    const user = userEvent.setup()
    render(<Cart />)

    await user.click(screen.getByLabelText('cart'))

    // Dialog should be open with title
    expect(screen.getByText('Cart')).toBeInTheDocument()
  })

  describe('when not authenticated', () => {
    it('should show login prompt when opening cart', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      expect(screen.getByText('使用 Google 帳號登入')).toBeInTheDocument()
    })

    it('should show continue shopping button', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      expect(screen.getByText('Continue Shopping')).toBeInTheDocument()
    })
  })

  describe('when authenticated with empty cart', () => {
    beforeEach(() => {
      mockAuthState = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test',
          role: 'USER',
        },
        isAuthenticated: true,
        loading: false,
        loginWithGoogle: vi.fn(),
        logout: vi.fn(),
      }
    })

    it('should show empty cart message', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      // Text spans multiple elements inside h5, so use a function matcher
      expect(
        screen.getByText((_content, element) => {
          return (
            element?.tagName === 'H5' &&
            (element?.textContent?.includes('Your cart is empty!') ?? false)
          )
        }),
      ).toBeInTheDocument()
    })

    it('should show Go Shopping button', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      expect(screen.getByText('Go Shopping')).toBeInTheDocument()
    })

    it('should navigate to category when clicking Go Shopping', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))
      await user.click(screen.getByText('Go Shopping'))

      expect(mockPush).toHaveBeenCalledWith('/category')
    })
  })

  describe('when authenticated with items in cart', () => {
    beforeEach(() => {
      mockAuthState = {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test',
          role: 'USER',
        },
        isAuthenticated: true,
        loading: false,
        loginWithGoogle: vi.fn(),
        logout: vi.fn(),
      }
      mockGlobalState = {
        state: {
          isLoading: false,
          cart: {
            items: [
              {
                id: 'item-1',
                productId: 'prod-1',
                quantity: 2,
                finalTotal: 1600,
                product: {
                  id: 'prod-1',
                  title: 'Maple Sword',
                  imageUrl: '/sword.jpg',
                  price: 800,
                },
              },
            ],
            total: 1600,
            finalTotal: 1600,
            coupon: null,
          },
        },
        removeCart: vi.fn(),
        addCouponCode: vi.fn(),
        updateQty: vi.fn(),
        updateQtyBySelect: vi.fn(),
      }
    })

    it('should show cart items table', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      expect(screen.getByText('Maple Sword')).toBeInTheDocument()
    })

    it('should show Checkout and Continue Shopping buttons', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      expect(screen.getByText('Checkout')).toBeInTheDocument()
      expect(screen.getByText('Continue Shopping')).toBeInTheDocument()
    })

    it('should navigate to customerOrder when clicking Checkout', async () => {
      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))
      await user.click(screen.getByText('Checkout'))

      expect(mockPush).toHaveBeenCalledWith('/customerOrder')
    })
  })

  describe('when auth is loading', () => {
    it('should show loading state', async () => {
      mockAuthState = {
        ...mockAuthState,
        loading: true,
      }

      const user = userEvent.setup()
      render(<Cart />)

      await user.click(screen.getByLabelText('cart'))

      expect(screen.getByText('載入中...')).toBeInTheDocument()
    })
  })
})
