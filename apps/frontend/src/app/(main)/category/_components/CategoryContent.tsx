'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { useGlobal } from '@/contexts/GlobalContext'
import { useProducts } from '@/contexts/ProductsContext'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/utils/currency'

const useCategories = () => {
  const { t } = useTranslation()
  return [
    { name: '', image: '/images/GIFs/pig.gif', label: t('CATEGORY.ALL') },
    {
      name: '熱銷商品',
      image: '/images/Korean Fan.png',
      label: t('CATEGORY.HOT'),
    },
    {
      name: '最新商品',
      image: '/images/Poison Mushroom.png',
      label: t('CATEGORY.NEW'),
    },
    {
      name: '楓葉武器',
      image: '/images/MapleScorpio.png',
      label: t('CATEGORY.MAPLE_WEAPON'),
    },
    {
      name: '楓葉防具',
      image: '/images/MapleShield.png',
      label: t('CATEGORY.MAPLE_ARMOR'),
    },
    {
      name: '不速之客',
      image: '/images/Last Unwelcome Guest Dagger (LUK).png',
      label: t('CATEGORY.UNWELCOME_GUEST'),
    },
  ]
}

const CategoryContent = () => {
  const { t } = useTranslation()
  const { state: productsState, getAllProducts, getProducts } = useProducts()
  const { addToCart } = useGlobal()
  const [tempCategory, setTempCategory] = useState('')
  const categories = useCategories()

  useEffect(() => {
    void getAllProducts()
    void getProducts()
  }, [getAllProducts, getProducts])

  const allProductsList = productsState.products || []

  const getCategoryCount = (categoryName: string) => {
    if (categoryName === '') return allProductsList.length
    return allProductsList.filter(item => item.category === categoryName).length
  }

  const activeProducts =
    tempCategory === ''
      ? productsState.allProducts || []
      : (productsState.products || []).filter(
          item => item.category === tempCategory,
        )

  const getBadgeVariant = (
    category: string,
  ): 'destructive' | 'default' | 'secondary' | 'outline' => {
    if (category === '熱銷商品') return 'destructive'
    if (category === '最新商品') return 'default'
    if (category === '楓葉武器' || category === '楓葉防具') return 'secondary'
    return 'outline'
  }

  return (
    <>
      <div
        className="h-[30vh] md:h-[50vh]"
        style={{
          backgroundImage: 'url(/images/Banner/mobs.jpg)',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center top',
        }}
      />
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Category Sidebar */}
          <div className="w-full lg:sticky lg:top-[93px] lg:w-1/4 lg:self-start">
            <div className="flex flex-wrap justify-between gap-4 lg:justify-start">
              {categories.map(cat => (
                <button
                  key={cat.name}
                  onClick={() => setTempCategory(cat.name)}
                  className={cn(
                    'flex w-full flex-row items-center justify-start rounded border border-[0.5px] p-2 transition-all duration-500 sm:w-[30%] lg:w-full',
                    tempCategory === cat.name
                      ? 'border-primary bg-primary text-primary-foreground shadow-[0_2px_10px_var(--color-primary)]'
                      : 'border-[#ccc] hover:border-primary hover:shadow-[0_1px_5px_var(--color-primary)]',
                  )}
                >
                  <div className="relative h-[50px] w-[50px] shrink-0">
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      style={{ objectFit: 'contain' }}
                      unoptimized={cat.image.endsWith('.gif')}
                    />
                  </div>
                  <span className="ml-4 font-bold">{cat.label}</span>
                  <span
                    className={cn(
                      'ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium',
                      tempCategory === cat.name
                        ? 'bg-white/90 text-primary'
                        : 'bg-muted',
                    )}
                  >
                    {getCategoryCount(cat.name)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Products */}
          <div className="flex-1">
            <h4 className="mb-6 inline-block border-b-[3px] border-primary pb-2 text-3xl font-semibold">
              {categories.find(c => c.name === tempCategory)?.label ||
                t('CATEGORY.ALL')}
            </h4>
            <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {activeProducts.map(item => (
                <Card
                  key={item.id}
                  className="flex h-full flex-col transition-all duration-500 hover:shadow-[0_1px_3px_#000]"
                >
                  <div className="relative border-b border-[#dee2e6]">
                    <Badge
                      variant={getBadgeVariant(item.category)}
                      className="absolute right-2 top-2 z-10"
                    >
                      {item.category}
                    </Badge>
                    <div
                      className="my-8 h-[100px] sm:h-[120px]"
                      style={{
                        backgroundImage: `url(${item.imageUrl})`,
                        backgroundSize: 'contain',
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'center',
                      }}
                    />
                  </div>
                  <CardContent className="flex-1">
                    <p className="text-center text-base font-bold">
                      {item.title}
                    </p>
                    <p className="overflow-hidden text-ellipsis whitespace-nowrap text-center text-sm text-muted-foreground">
                      {item.content}
                    </p>
                    <div className="mt-4 flex items-end justify-center">
                      {item.price ? (
                        <>
                          <del className="pr-2 text-xl text-muted-foreground">
                            {formatCurrency(item.originPrice)}
                          </del>
                          <span className="text-2xl font-bold text-primary">
                            {formatCurrency(item.price)}
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl">
                          {formatCurrency(item.originPrice)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="flex-col gap-2">
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/detail/${item.id}`}>
                        {t('PRODUCT.VIEW_MORE')}
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => addToCart(item.id, 1)}
                    >
                      {t('PRODUCT.ADD_TO_CART')}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
            {tempCategory === '' && productsState.pagination && (
              <Pagination
                pagination={productsState.pagination}
                onChange={page => getAllProducts(page)}
              />
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default CategoryContent
