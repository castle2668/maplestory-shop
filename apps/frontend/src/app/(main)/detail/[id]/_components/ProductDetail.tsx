'use client'

import type { IProduct } from '@maplestory-shop/shared-types'
import Link from 'next/link'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import { useGlobal } from '@/contexts/GlobalContext'
import { formatCurrency } from '@/utils/currency'

interface ProductDetailProps {
  product: IProduct
}

const getBadgeClassName = (category: string): string => {
  if (category === '熱銷商品')
    return 'bg-red-500 text-white hover:bg-red-500/80'
  if (category === '最新商品')
    return 'bg-yellow-500 text-white hover:bg-yellow-500/80'
  if (category === '楓葉武器' || category === '楓葉防具')
    return 'bg-primary text-primary-foreground hover:bg-primary/80'
  return 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
}

const ProductDetail = ({ product }: ProductDetailProps) => {
  const { t } = useTranslation()
  const { addToCart } = useGlobal()
  const [selectedQty, setSelectedQty] = useState<number>(0)

  const handleAddToCart = () => {
    if (selectedQty > 0) {
      void addToCart(product.id, selectedQty)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">{t('NAV.HOME')}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/category">{t('NAV.PRODUCTS')}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Left Column - Product Image and Description */}
        <div className="md:col-span-1">
          <div
            className="rounded-[10px] p-6 sm:p-8"
            style={{ border: '4px double #939699' }}
          >
            <div
              className="mb-8 h-[150px] bg-contain bg-center bg-no-repeat sm:h-[250px]"
              style={{ backgroundImage: `url(${product.imageUrl})` }}
            />
            <h6 className="mb-2 border-t border-[#dee2e6] pt-4 text-base font-semibold text-primary">
              {t('PRODUCT.PRODUCT_DESCRIPTION')}
            </h6>
            <p className="mb-8 whitespace-pre-line text-sm">
              {product.content}
            </p>
            <h6 className="mb-2 border-t border-[#dee2e6] pt-4 text-base font-semibold text-primary">
              {t('PRODUCT.PRODUCT_SPECS')}
            </h6>
            <p className="whitespace-pre-line text-sm">{product.description}</p>
          </div>
        </div>

        {/* Right Column - Product Info */}
        <div className="md:col-span-2">
          <div
            className="rounded-[10px] p-6 sm:p-8"
            style={{ border: '4px double #939699' }}
          >
            <div className="flex justify-end mb-2">
              <Badge className={getBadgeClassName(product.category)}>
                {product.category}
              </Badge>
            </div>

            <h2
              className="text-3xl font-semibold tracking-[3px] relative pb-4 border-b border-[#dee2e6] mb-8
                after:content-[''] after:absolute after:bottom-[3px] after:left-0 after:right-0 after:h-[2px] after:bg-[#adb5bd]"
            >
              {product.title}
            </h2>

            {product.price ? (
              <>
                <p className="text-base text-muted-foreground mt-6">
                  {t('PRODUCT.ORIGINAL_PRICE')} NT
                  {formatCurrency(product.originPrice)}
                </p>
                <p className="text-[22px] font-semibold text-primary mb-4">
                  {t('PRODUCT.SPECIAL_PRICE')} NT{formatCurrency(product.price)}
                </p>
              </>
            ) : (
              <p className="text-2xl mt-6 mb-4">
                NT{formatCurrency(product.originPrice)}
              </p>
            )}

            <div className="my-6">
              <Select
                value={selectedQty === 0 ? '' : String(selectedQty)}
                onValueChange={val => setSelectedQty(Number(val))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t('PRODUCT.SELECT_QUANTITY')} />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                    <SelectItem key={num} value={String(num)}>
                      {t('PRODUCT.SELECT_QTY_OPTION', {
                        num,
                        unit: product.unit,
                      })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <p className="mb-6">
              {t('PRODUCT.SUBTOTAL')}{' '}
              <strong>{formatCurrency(product.price * selectedQty)}</strong>{' '}
              {t('PRODUCT.CURRENCY_UNIT')}
            </p>

            <Button
              className="w-full mb-8"
              size="lg"
              disabled={selectedQty === 0}
              onClick={handleAddToCart}
            >
              {t('PRODUCT.ADD_TO_CART')}
            </Button>

            <h6 className="text-base font-semibold text-primary pt-4 border-t border-[#dee2e6] mb-2">
              {t('PRODUCT.SHIPPING_INFO')}
            </h6>
            <p className="mb-6">{t('PRODUCT.SHIPPING_NOTICE')}</p>

            <div className="border-[3px] border-[#ccc] rounded-[10px] overflow-hidden">
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell className="w-24 whitespace-nowrap font-bold">
                      {t('PRODUCT.DELIVERY_TIME')}
                    </TableCell>
                    <TableCell>
                      <span className="text-destructive">
                        {t('PRODUCT.DELIVERY_TIME_HIGHLIGHT')}
                      </span>
                      {t('PRODUCT.DELIVERY_TIME_DESC')}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-nowrap font-bold">
                      {t('PRODUCT.DELIVERY_METHOD')}
                    </TableCell>
                    <TableCell>{t('PRODUCT.DELIVERY_METHOD_DESC')}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-nowrap font-bold">
                      {t('PRODUCT.DELIVERY_RANGE')}
                    </TableCell>
                    <TableCell>{t('PRODUCT.DELIVERY_RANGE_DESC')}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-nowrap font-bold">
                      {t('PRODUCT.AFTER_SALES')}
                    </TableCell>
                    <TableCell>{t('PRODUCT.AFTER_SALES_DESC')}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
