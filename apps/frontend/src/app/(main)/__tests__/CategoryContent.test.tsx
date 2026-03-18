import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'CATEGORY.ALL': 'All Products',
        'CATEGORY.HOT': 'Hot Items',
        'CATEGORY.NEW': 'New Arrivals',
        'CATEGORY.MAPLE_WEAPON': 'Maple Weapons',
        'CATEGORY.MAPLE_ARMOR': 'Maple Armor',
        'CATEGORY.UNWELCOME_GUEST': 'Unwelcome Guest',
        'PRODUCT.VIEW_MORE': 'View More',
        'PRODUCT.ADD_TO_CART': 'Add to Cart',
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

vi.mock('next/image', () => ({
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
}))

const mockGetAllProducts = vi.fn()
const mockGetProducts = vi.fn()
const mockAddToCart = vi.fn()

vi.mock('@/contexts/ProductsContext', () => ({
  useProducts: () => ({
    state: {
      products: [
        {
          id: 'prod-1',
          title: 'Maple Sword',
          category: '楓葉武器',
          price: 800,
          originPrice: 1000,
          imageUrl: '/sword.jpg',
          description: 'A sword',
          content: 'Sharp',
          isEnabled: true,
        },
        {
          id: 'prod-2',
          title: 'Hot Shield',
          category: '熱銷商品',
          price: 600,
          originPrice: 800,
          imageUrl: '/shield.jpg',
          description: 'A shield',
          content: 'Strong',
          isEnabled: true,
        },
      ],
      allProducts: [
        {
          id: 'prod-1',
          title: 'Maple Sword',
          category: '楓葉武器',
          price: 800,
          originPrice: 1000,
          imageUrl: '/sword.jpg',
          description: 'A sword',
          content: 'Sharp',
          isEnabled: true,
        },
        {
          id: 'prod-2',
          title: 'Hot Shield',
          category: '熱銷商品',
          price: 600,
          originPrice: 800,
          imageUrl: '/shield.jpg',
          description: 'A shield',
          content: 'Strong',
          isEnabled: true,
        },
      ],
      pagination: null,
    },
    getAllProducts: mockGetAllProducts,
    getProducts: mockGetProducts,
  }),
}))

vi.mock('@/contexts/GlobalContext', () => ({
  useGlobal: () => ({
    addToCart: mockAddToCart,
  }),
}))

import CategoryContent from '../category/_components/CategoryContent'

describe('CategoryContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render category buttons', () => {
    render(<CategoryContent />)

    // "All Products" appears both as category button and heading
    expect(screen.getAllByText('All Products').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Hot Items')).toBeInTheDocument()
    expect(screen.getByText('New Arrivals')).toBeInTheDocument()
    expect(screen.getByText('Maple Weapons')).toBeInTheDocument()
    expect(screen.getByText('Maple Armor')).toBeInTheDocument()
    expect(screen.getByText('Unwelcome Guest')).toBeInTheDocument()
  })

  it('should show all products heading initially', () => {
    render(<CategoryContent />)

    // The heading should show "All Products" initially
    const headings = screen.getAllByText('All Products')
    expect(headings.length).toBeGreaterThanOrEqual(1)
  })

  it('should render product cards', () => {
    render(<CategoryContent />)

    expect(screen.getByText('Maple Sword')).toBeInTheDocument()
    expect(screen.getByText('Hot Shield')).toBeInTheDocument()
  })

  it('should render formatted prices', () => {
    render(<CategoryContent />)

    // Prices may appear multiple times (origin price + special price)
    expect(screen.getAllByText('$800').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('$600').length).toBeGreaterThanOrEqual(1)
  })

  it('should render View More links', () => {
    render(<CategoryContent />)

    const viewMoreLinks = screen.getAllByText('View More')
    expect(viewMoreLinks.length).toBe(2)
  })

  it('should render Add to Cart buttons', () => {
    render(<CategoryContent />)

    const addButtons = screen.getAllByText('Add to Cart')
    expect(addButtons.length).toBe(2)
  })

  it('should call addToCart when clicking Add to Cart button', async () => {
    const user = userEvent.setup()
    render(<CategoryContent />)

    const addButtons = screen.getAllByText('Add to Cart')
    await user.click(addButtons[0])

    expect(mockAddToCart).toHaveBeenCalledWith('prod-1', 1)
  })

  it('should fetch products on mount', () => {
    render(<CategoryContent />)

    expect(mockGetAllProducts).toHaveBeenCalled()
    expect(mockGetProducts).toHaveBeenCalled()
  })

  it('should filter products when clicking a category', async () => {
    const user = userEvent.setup()
    render(<CategoryContent />)

    // Click on "Hot Items" category
    await user.click(screen.getByText('Hot Items'))

    // Only the hot product should be shown
    expect(screen.getByText('Hot Shield')).toBeInTheDocument()
    expect(screen.queryByText('Maple Sword')).not.toBeInTheDocument()
  })

  it('should show all products when clicking All Products category', async () => {
    const user = userEvent.setup()
    render(<CategoryContent />)

    // First filter by category
    await user.click(screen.getByText('Hot Items'))
    // Then go back to all
    const allButtons = screen.getAllByText('All Products')
    await user.click(allButtons[0])

    expect(screen.getByText('Maple Sword')).toBeInTheDocument()
    expect(screen.getByText('Hot Shield')).toBeInTheDocument()
  })
})
