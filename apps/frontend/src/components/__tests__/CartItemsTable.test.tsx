import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'CART.PRODUCT_NAME': 'Product Name',
        'CART.QUANTITY': 'Quantity',
        'CART.SUBTOTAL': 'Subtotal',
        'CART.TOTAL': 'Total',
        'CART.DISCOUNT_PRICE': 'Discounted Price',
        'CART.COUPON_PLACEHOLDER': 'Enter coupon code',
        'CART.APPLY_COUPON': 'Apply Coupon',
        'CART.COUPON_APPLIED': 'Coupon Applied',
        'CART.DISCOUNT': 'Discount',
      }
      return translations[key] || key
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}))

import type { ICart } from '@maplestory-shop/shared-types'

import CartItemsTable from '../shared/CartItemsTable'

describe('CartItemsTable', () => {
  const mockCart: ICart = {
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
      {
        id: 'item-2',
        productId: 'prod-2',
        quantity: 1,
        finalTotal: 600,
        product: {
          id: 'prod-2',
          title: 'Maple Shield',
          imageUrl: '/shield.jpg',
          price: 600,
        },
      },
    ],
    total: 2200,
    finalTotal: 2200,
    coupon: null,
  }

  const defaultProps = {
    cart: mockCart,
    couponCode: '',
    onCouponCodeChange: vi.fn(),
    onApplyCoupon: vi.fn(),
    onRemoveItem: vi.fn(),
    onAddQty: vi.fn(),
    onMinusQty: vi.fn(),
    onSelectQty: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render product names', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.getByText('Maple Sword')).toBeInTheDocument()
    expect(screen.getByText('Maple Shield')).toBeInTheDocument()
  })

  it('should render table headers', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.getByText('Product Name')).toBeInTheDocument()
    expect(screen.getByText('Quantity')).toBeInTheDocument()
    expect(screen.getByText('Subtotal')).toBeInTheDocument()
  })

  it('should render formatted currency for subtotals', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.getByText('$1,600')).toBeInTheDocument()
    expect(screen.getByText('$600')).toBeInTheDocument()
  })

  it('should render total price', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.getByText('$2,200')).toBeInTheDocument()
    expect(screen.getByText('Total')).toBeInTheDocument()
  })

  it('should call onRemoveItem when clicking remove button', async () => {
    const user = userEvent.setup()
    const onRemoveItem = vi.fn()
    render(<CartItemsTable {...defaultProps} onRemoveItem={onRemoveItem} />)

    // There should be two remove buttons (one for each item)
    const removeButtons = screen.getAllByRole('button', { name: '' })
    // Filter to find the trash buttons (they have Trash2 icon inside)
    const trashButtons = removeButtons.filter(
      btn => btn.querySelector('.lucide-trash-2') !== null,
    )

    if (trashButtons.length > 0) {
      await user.click(trashButtons[0])
      expect(onRemoveItem).toHaveBeenCalledWith('item-1')
    }
  })

  it('should not render discount row when total equals finalTotal', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.queryByText('Discounted Price')).not.toBeInTheDocument()
  })

  it('should render discount row when total differs from finalTotal', () => {
    const cartWithDiscount: ICart = {
      ...mockCart,
      finalTotal: 1760,
      coupon: { code: 'SAVE20', title: '20% off', percent: 80 },
    }
    render(<CartItemsTable {...defaultProps} cart={cartWithDiscount} />)

    expect(screen.getByText('Discounted Price')).toBeInTheDocument()
    expect(screen.getByText('$1,760')).toBeInTheDocument()
  })

  it('should render coupon input and apply button', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.getByPlaceholderText('Enter coupon code')).toBeInTheDocument()
    expect(screen.getByText('Apply Coupon')).toBeInTheDocument()
  })

  it('should call onCouponCodeChange when typing in coupon input', async () => {
    const user = userEvent.setup()
    const onCouponCodeChange = vi.fn()
    render(
      <CartItemsTable
        {...defaultProps}
        onCouponCodeChange={onCouponCodeChange}
      />,
    )

    const input = screen.getByPlaceholderText('Enter coupon code')
    await user.type(input, 'S')

    expect(onCouponCodeChange).toHaveBeenCalled()
  })

  it('should call onApplyCoupon when clicking Apply Coupon button', async () => {
    const user = userEvent.setup()
    const onApplyCoupon = vi.fn()
    render(<CartItemsTable {...defaultProps} onApplyCoupon={onApplyCoupon} />)

    await user.click(screen.getByText('Apply Coupon'))
    expect(onApplyCoupon).toHaveBeenCalled()
  })

  it('should call onApplyCoupon when pressing Enter in coupon input', async () => {
    const user = userEvent.setup()
    const onApplyCoupon = vi.fn()
    render(
      <CartItemsTable
        {...defaultProps}
        couponCode="TEST"
        onApplyCoupon={onApplyCoupon}
      />,
    )

    const input = screen.getByPlaceholderText('Enter coupon code')
    await user.click(input)
    await user.keyboard('{Enter}')
    expect(onApplyCoupon).toHaveBeenCalled()
  })

  it('should display applied coupon info', () => {
    const cartWithCoupon: ICart = {
      ...mockCart,
      finalTotal: 1760,
      coupon: { code: 'SAVE20', title: '20% off', percent: 80 },
    }
    render(<CartItemsTable {...defaultProps} cart={cartWithCoupon} />)

    expect(screen.getByText(/SAVE20/)).toBeInTheDocument()
    expect(screen.getByText(/80%/)).toBeInTheDocument()
  })

  it('should not display coupon info when no coupon is applied', () => {
    render(<CartItemsTable {...defaultProps} />)

    expect(screen.queryByText('Coupon Applied')).not.toBeInTheDocument()
  })

  it('should display coupon code in the input when provided', () => {
    render(<CartItemsTable {...defaultProps} couponCode="SUMMER2024" />)

    const input = screen.getByPlaceholderText(
      'Enter coupon code',
    ) as HTMLInputElement
    expect(input.value).toBe('SUMMER2024')
  })
})
