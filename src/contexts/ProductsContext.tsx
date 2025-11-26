'use client'

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
} from 'react'

import { apiGetAllProducts, apiGetPageProducts } from '@/lib/api'

import { useGlobal } from './GlobalContext'

interface Product {
  id: string
  title: string
  category: string
  origin_price: number
  price: number
  unit: string
  imageUrl: string
  content: string
  description: string
}

interface Pagination {
  total_pages: number
  current_page: number
  has_pre: boolean
  has_next: boolean
  category: string
}

interface ProductsState {
  products: Product[]
  pagination: Pagination | null
  allProducts: Product[]
}

type ProductsAction =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | {
      type: 'SET_ALL_PRODUCTS'
      payload: { products: Product[]; pagination: Pagination }
    }

const initialState: ProductsState = {
  products: [],
  pagination: null,
  allProducts: [],
}

function productsReducer(
  state: ProductsState,
  action: ProductsAction
): ProductsState {
  switch (action.type) {
    case 'SET_PRODUCTS':
      return { ...state, products: action.payload }
    case 'SET_ALL_PRODUCTS':
      return {
        ...state,
        allProducts: action.payload.products,
        pagination: action.payload.pagination,
      }
    default:
      return state
  }
}

interface ProductsContextType {
  state: ProductsState
  getProducts: () => Promise<void>
  getAllProducts: (_page?: number) => Promise<void>
}

const ProductsContext = createContext<ProductsContextType | undefined>(
  undefined
)

const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(productsReducer, initialState)
  const { updateLoading } = useGlobal()

  const getProducts = useCallback(async () => {
    try {
      updateLoading(true)
      const response = await apiGetAllProducts()
      dispatch({ type: 'SET_PRODUCTS', payload: response.data.products })
    } catch (error) {
      console.error('Failed to get products:', error)
    } finally {
      updateLoading(false)
    }
  }, [updateLoading])

  const getAllProducts = useCallback(
    async (page = 1) => {
      try {
        updateLoading(true)
        const response = await apiGetPageProducts(page)
        dispatch({
          type: 'SET_ALL_PRODUCTS',
          payload: {
            products: response.data.products,
            pagination: response.data.pagination,
          },
        })
      } catch (error) {
        console.error('Failed to get all products:', error)
      } finally {
        updateLoading(false)
      }
    },
    [updateLoading]
  )

  return (
    <ProductsContext.Provider
      value={{
        state,
        getProducts,
        getAllProducts,
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export const useProducts = () => {
  const context = useContext(ProductsContext)
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider')
  }
  return context
}

export default ProductsProvider
