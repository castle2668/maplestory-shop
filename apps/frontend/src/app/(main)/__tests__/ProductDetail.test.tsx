import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        'NAV.HOME': 'Home',
        'NAV.PRODUCTS': 'Products',
        'PRODUCT.PRODUCT_DESCRIPTION': 'Product Description',
        'PRODUCT.PRODUCT_SPECS': 'Product Specifications',
        'PRODUCT.ORIGINAL_PRICE': 'Original Price',
        'PRODUCT.SPECIAL_PRICE': 'Special Price',
        'PRODUCT.SELECT_QUANTITY': 'Select Quantity',
        'PRODUCT.ADD_TO_CART': 'Add to Cart',
        'PRODUCT.SUBTOTAL': 'Subtotal',
        'PRODUCT.CURRENCY_UNIT': 'NTD',
        'PRODUCT.SHIPPING_INFO': 'Shipping Info',
        'PRODUCT.SHIPPING_NOTICE': 'Shipping notice text',
        'PRODUCT.DELIVERY_TIME': 'Delivery Time:',
        'PRODUCT.DELIVERY_TIME_HIGHLIGHT': 'Fast delivery',
        'PRODUCT.DELIVERY_TIME_DESC': 'Delivery desc',
        'PRODUCT.DELIVERY_METHOD': 'Delivery Method:',
        'PRODUCT.DELIVERY_METHOD_DESC': 'Method desc',
        'PRODUCT.DELIVERY_RANGE': 'Delivery Range:',
        'PRODUCT.DELIVERY_RANGE_DESC': 'Range desc',
        'PRODUCT.AFTER_SALES': 'After-Sales:',
        'PRODUCT.AFTER_SALES_DESC': 'After-sales desc',
      }
      if (key === 'PRODUCT.SELECT_QTY_OPTION' && opts) {
        return `Buy ${opts.num} ${opts.unit}`
      }
      return translations[key] || key
    },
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

const mockAddToCart = vi.fn()

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    addToCart: mockAddToCart,
  }),
}))

import type { IProduct } from '@maplestory-shop/shared-types'

import ProductDetail from '@/app/(main)/detail/[id]/_components/ProductDetail'

describe('ProductDetail', () => {
  const mockProduct: IProduct = {
    id: 'prod-1',
    title: 'Maple Sword',
    category: '楓葉武器',
    price: 800,
    originPrice: 1000,
    imageUrl: '/sword.jpg',
    description: 'A sharp maple sword',
    content: 'Made from maple wood',
    unit: 'piece',
    isEnabled: true,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render product title', () => {
    render(<ProductDetail product={mockProduct} />)

    // Title appears in both breadcrumb and heading
    const titles = screen.getAllByText('Maple Sword')
    expect(titles.length).toBeGreaterThanOrEqual(2)
  })

  it('should render product category badge', () => {
    render(<ProductDetail product={mockProduct} />)

    expect(screen.getByText('楓葉武器')).toBeInTheDocument()
  })

  it('should render product content and description', () => {
    render(<ProductDetail product={mockProduct} />)

    expect(screen.getByText('Made from maple wood')).toBeInTheDocument()
    expect(screen.getByText('A sharp maple sword')).toBeInTheDocument()
  })

  it('should render original and special prices', () => {
    render(<ProductDetail product={mockProduct} />)

    expect(screen.getByText(/Original Price/)).toBeInTheDocument()
    expect(screen.getByText(/Special Price/)).toBeInTheDocument()
  })

  it('should render breadcrumb navigation', () => {
    render(<ProductDetail product={mockProduct} />)

    expect(screen.getByText('Home')).toBeInTheDocument()
    expect(screen.getByText('Products')).toBeInTheDocument()
  })

  it('should render Add to Cart button (disabled initially)', () => {
    render(<ProductDetail product={mockProduct} />)

    const addButton = screen.getByText('Add to Cart')
    expect(addButton).toBeInTheDocument()
    // Button should be disabled because no quantity is selected
    expect(addButton.closest('button')).toBeDisabled()
  })

  it('should render shipping information table', () => {
    render(<ProductDetail product={mockProduct} />)

    expect(screen.getByText('Delivery Time:')).toBeInTheDocument()
    expect(screen.getByText('Delivery Method:')).toBeInTheDocument()
    expect(screen.getByText('Delivery Range:')).toBeInTheDocument()
    expect(screen.getByText('After-Sales:')).toBeInTheDocument()
  })

  it('should show subtotal as $0 initially', () => {
    render(<ProductDetail product={mockProduct} />)

    // Subtotal should show $0 when no quantity selected
    expect(screen.getByText('$0')).toBeInTheDocument()
  })

  it('should render product without special price when price is 0', () => {
    const productNoSpecialPrice = { ...mockProduct, price: 0 }
    render(<ProductDetail product={productNoSpecialPrice} />)

    // Should show only origin price without "Special Price" label
    expect(screen.queryByText(/Special Price/)).not.toBeInTheDocument()
  })
})
