'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useGlobal } from '@/contexts/GlobalContext'
import { apiGetOrder, apiPayOrder } from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

const CustomerCheckoutContent = () => {
  const { t } = useTranslation()
  const params = useParams()
  const { updateLoading, updateMessage, getCart } = useGlobal()
  const [order, setOrder] = useState<any>({ user: {}, products: [] })

  useEffect(() => {
    const orderId = params?.orderId as string
    if (!orderId) return

    const fetchOrder = async () => {
      try {
        updateLoading(true)
        const response = await apiGetOrder(orderId)
        const orderData = response.data.order || {}
        // 將 products 物件轉換為陣列
        let productsArray = []
        if (Array.isArray(orderData.products)) {
          productsArray = orderData.products
        } else if (
          orderData.products &&
          typeof orderData.products === 'object'
        ) {
          productsArray = Object.values(orderData.products)
        }
        setOrder({
          ...orderData,
          products: productsArray,
          user: orderData.user || {},
        })
      } catch (error) {
        console.error('Failed to fetch order:', error)
      } finally {
        updateLoading(false)
      }
    }
    fetchOrder()
  }, [params?.orderId, updateLoading])

  const handlePayOrder = async () => {
    const orderId = params?.orderId as string
    if (!orderId) return

    try {
      updateLoading(true)
      const response = await apiPayOrder(orderId)
      if (response.data.success) {
        const orderResponse = await apiGetOrder(orderId)
        const orderData = orderResponse.data.order || {}
        // 將 products 物件轉換為陣列
        let productsArray = []
        if (Array.isArray(orderData.products)) {
          productsArray = orderData.products
        } else if (
          orderData.products &&
          typeof orderData.products === 'object'
        ) {
          productsArray = Object.values(orderData.products)
        }
        setOrder({
          ...orderData,
          products: productsArray,
          user: orderData.user || {},
        })
        await getCart()
        updateMessage(t('CHECKOUT.PAYMENT_SUCCESS'), 'success')
      }
    } catch {
      updateMessage(t('CHECKOUT.PAYMENT_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
      {!order.isPaid ? (
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold mb-8 pb-2 inline-block border-b-[3px] border-[#c1170c]">
            {t('CHECKOUT.CONFIRM_ORDER')}
          </h1>
        </div>
      ) : (
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold mb-8 pb-2 inline-block border-b-[3px] border-[#c1170c]">
            {t('CHECKOUT.PAYMENT_COMPLETE')}
          </h1>
          <p className="text-lg mb-8">{t('CHECKOUT.THANK_YOU')}</p>
        </div>
      )}

      {order.isPaid && (
        <div
          className="bg-cover bg-no-repeat bg-center h-[300px] md:h-[500px] mb-8"
          style={{ backgroundImage: 'url(/images/Banner/thanks.jpg)' }}
        />
      )}

      <form
        onSubmit={e => {
          e.preventDefault()
          handlePayOrder()
        }}
      >
        {!order.isPaid && (
          <div className="mb-8 rounded-md border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">
                    {t('CART.PRODUCT_NAME')}
                  </TableHead>
                  <TableHead className="whitespace-nowrap">
                    {t('CART.QUANTITY')}
                  </TableHead>
                  <TableHead className="text-right whitespace-nowrap">
                    {t('CHECKOUT.UNIT_PRICE')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.isArray(order.products) &&
                  order.products.length > 0 &&
                  order.products.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.product?.title}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.finalTotal)}
                      </TableCell>
                    </TableRow>
                  ))}
                <TableRow>
                  <TableCell colSpan={2} className="text-right">
                    <span className="font-bold">{t('CHECKOUT.TOTAL')}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(order.total)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}

        {!order.isPaid && (
          <div className="text-center mb-8">
            <h1 className="text-4xl font-semibold mb-8 pb-2 inline-block border-b-[3px] border-[#c1170c]">
              {t('CHECKOUT.ORDER_INFO')}
            </h1>
          </div>
        )}

        <div className="mb-8 rounded-md border shadow-sm overflow-hidden">
          <Table>
            <TableBody>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.EMAIL')}
                </TableCell>
                <TableCell>{order.user?.email}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.NAME')}
                </TableCell>
                <TableCell>{order.user?.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.RECIPIENT_PHONE')}
                </TableCell>
                <TableCell>{order.user?.tel}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.RECIPIENT_ADDRESS')}
                </TableCell>
                <TableCell>{order.user?.address}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.PAYMENT_STATUS')}
                </TableCell>
                <TableCell>
                  {!order.isPaid ? (
                    <span>{t('CHECKOUT.NOT_PAID')}</span>
                  ) : (
                    <span className="text-green-600">{t('CHECKOUT.PAID')}</span>
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end gap-2">
          {!order.isPaid ? (
            <>
              <Button asChild variant="outline">
                <Link href="/">{t('CHECKOUT.CANCEL_PURCHASE')}</Link>
              </Button>
              <Button onClick={handlePayOrder}>
                {t('CHECKOUT.CONFIRM_PAYMENT')}
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link href="/">{t('CHECKOUT.BACK_HOME')}</Link>
              </Button>
              <Button asChild>
                <Link href="/category">{t('CHECKOUT.CONTINUE_SHOPPING')}</Link>
              </Button>
            </>
          )}
        </div>
      </form>
    </div>
  )
}

export default CustomerCheckoutContent
