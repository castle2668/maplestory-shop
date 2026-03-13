import type { IProduct } from '@maplestory-shop/shared-types'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { backendFetch } from '@/lib/backendClient'

import ProductDetail from './_components/ProductDetail'

interface PageProps {
  params: Promise<{ id: string }>
}

async function getProduct(id: string): Promise<IProduct | null> {
  try {
    const product = await backendFetch<IProduct>(`/products/${id}`)
    if (!product || !product.isEnabled) return null
    return product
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
      description: product.content ?? undefined,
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
