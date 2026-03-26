'use client'

import type { IPagination, IProduct } from '@maplestory-shop/shared-types'
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from 'react'
import { toast } from 'sonner'

import { apiGetAllProducts, apiGetPageProducts } from '@/lib/apiClient'

import { useGlobal } from './GlobalContext'

interface Product extends IProduct {}

interface Pagination extends IPagination {}

interface ProductsState {
  products: Product[]
  pagination: Pagination | null
  allProducts: Product[]
}

type ProductsAction =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | {
      type: 'SET_ALL_PRODUCTS'
      payload: { products: Product[]; pagination: Pagination | null }
    }

const initialState: ProductsState = {
  products: [],
  pagination: null,
  allProducts: [],
}

function productsReducer(
  state: ProductsState,
  action: ProductsAction,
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
  undefined,
)

const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(productsReducer, initialState)
  const { updateLoading } = useGlobal()

  const getProducts = useCallback(async () => {
    try {
      updateLoading(true)
      const response = await apiGetAllProducts()
      // 確保 products 是陣列，避免 undefined 錯誤
      const products = response.data?.products || []
      dispatch({ type: 'SET_PRODUCTS', payload: products })
    } catch (error) {
      console.error('Failed to get products:', error)
      toast.error('Failed to load products')
      // 發生錯誤時，重置為空陣列
      dispatch({ type: 'SET_PRODUCTS', payload: [] })
    } finally {
      updateLoading(false)
    }
  }, [updateLoading])

  const getAllProducts = useCallback(
    async (page = 1) => {
      try {
        updateLoading(true)
        const response = await apiGetPageProducts(page)
        // 確保資料結構正確，避免 undefined 錯誤
        const products = response.data?.products || []
        const pagination = response.data?.pagination || null
        dispatch({
          type: 'SET_ALL_PRODUCTS',
          payload: {
            products,
            pagination,
          },
        })
      } catch (error) {
        console.error('Failed to get all products:', error)
        toast.error('Failed to load products')
        // 發生錯誤時，重置為空陣列
        dispatch({
          type: 'SET_ALL_PRODUCTS',
          payload: {
            products: [],
            pagination: null,
          },
        })
      } finally {
        updateLoading(false)
      }
    },
    [updateLoading],
  )

  const contextValue = useMemo(
    () => ({
      state,
      getProducts,
      getAllProducts,
    }),
    [state, getProducts, getAllProducts],
  )

  return (
    <ProductsContext.Provider value={contextValue}>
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
