import { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { backendFetch } from '@/lib/backendClient'

import ProductDetail from './_components/ProductDetail'

interface Product {
  id: string
  title: string
  content: string
  description: string
  imageUrl: string
  category: string
  price: number
  origin_price: number
  unit: string
  is_enabled: boolean | number
}

interface BackendProduct {
  id: string
  title: string
  content: string
  description: string
  imageUrl: string
  category: string
  price: number
  originPrice: number
  unit: string
  isEnabled: boolean
}

interface PageProps {
  params: Promise<{ id: string }>
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    const product = await backendFetch<BackendProduct>(`/products/${id}`)
    if (!product || !product.isEnabled) return null
    // 轉換成前端格式
    return {
      ...product,
      origin_price: product.originPrice,
      is_enabled: product.isEnabled,
    }
  } catch {
    return null
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    return { title: '產品不存在' }
  }

  return {
    title: product.title,
    description: product.content,
    openGraph: {
      title: product.title,
      description: product.content,
      images: [{ url: product.imageUrl }],
    },
  }
}

const DetailPage = async ({ params }: PageProps) => {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    notFound()
  }

  return <ProductDetail product={product} />
}

export default DetailPage
