import { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getDocument } from '@/lib/firebase/firestore'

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

interface PageProps {
  params: Promise<{ id: string }>
}

async function getProduct(id: string): Promise<Product | null> {
  const product = await getDocument<Product>('products', id)
  if (!product) return null
  const isEnabled = product.is_enabled === 1 || product.is_enabled === true
  if (!isEnabled) return null
  return product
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
