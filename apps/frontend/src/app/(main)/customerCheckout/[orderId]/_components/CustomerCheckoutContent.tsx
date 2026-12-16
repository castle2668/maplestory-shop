'use client'

import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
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
import {
  apiCreateCheckoutSession,
  apiGetOrder,
  apiVerifyPayment,
} from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

const CustomerCheckoutContent = () => {
  const { t } = useTranslation()
  const params = useParams()
  const searchParams = useSearchParams()
  const { updateLoading, updateMessage, getCart } = useGlobal()
  const [order, setOrder] = useState<any>({ items: [] })

  const isPaid = order.status === 'PAID'
  const paymentResult = searchParams.get('payment')

  useEffect(() => {
    const orderId = params?.orderId as string
    if (!orderId) return

    const fetchOrder = async () => {
      try {
        updateLoading(true)
        const response = await apiGetOrder(orderId)
        setOrder(response.data.order || {})
      } catch (error) {
        console.error('Failed to fetch order:', error)
      } finally {
        updateLoading(false)
      }
    }
    void fetchOrder()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.orderId])

  // 從 Stripe 返回後，主動向後端驗證付款狀態
  useEffect(() => {
    const orderId = params?.orderId as string
    if (!orderId) return

    if (paymentResult === 'success' && !isPaid) {
      const verify = async () => {
        try {
          const res = await apiVerifyPayment(orderId)
          if (res.data.verified) {
            const orderRes = await apiGetOrder(orderId)
            setOrder(orderRes.data.order || {})
            void getCart()
            updateMessage(t('CHECKOUT.PAYMENT_SUCCESS'), 'success')
          }
        } catch {
          // Webhook 可能稍後才到，不阻斷使用者
        }
      }
      void verify()
    } else if (paymentResult === 'success' && isPaid) {
      updateMessage(t('CHECKOUT.PAYMENT_SUCCESS'), 'success')
    } else if (paymentResult === 'cancelled') {
      updateMessage(t('CHECKOUT.PAYMENT_CANCELLED'), 'danger')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentResult, isPaid])

  const handlePayOrder = async () => {
    const orderId = params?.orderId as string
    if (!orderId) return

    try {
      updateLoading(true)
      const response = await apiCreateCheckoutSession(orderId)
      const { checkoutUrl } = response.data

      if (checkoutUrl) {
        globalThis.location.href = checkoutUrl
      }
    } catch {
      updateMessage(t('CHECKOUT.PAYMENT_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
      {isPaid ? (
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold mb-8 pb-2 inline-block border-b-[3px] border-primary">
            {t('CHECKOUT.PAYMENT_COMPLETE')}
          </h1>
          <p className="text-lg mb-8">{t('CHECKOUT.THANK_YOU')}</p>
        </div>
      ) : (
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold mb-8 pb-2 inline-block border-b-[3px] border-primary">
            {t('CHECKOUT.CONFIRM_ORDER')}
          </h1>
        </div>
      )}

      {isPaid && (
        <div
          className="bg-cover bg-no-repeat bg-center h-[300px] md:h-[500px] mb-8"
          style={{ backgroundImage: 'url(/images/Banner/thanks.jpg)' }}
        />
      )}

      <form
        onSubmit={e => {
          e.preventDefault()
          void handlePayOrder()
        }}
      >
        {!isPaid && (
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
                {Array.isArray(order.items) &&
                  order.items.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.product?.title}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.price * item.quantity)}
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
                {order.total !== order.finalTotal && (
                  <TableRow>
                    <TableCell colSpan={2} className="text-right">
                      <span className="font-bold text-green-600">
                        {t('CART.DISCOUNT_PRICE')}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-green-600">
                      {formatCurrency(order.finalTotal)}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {!isPaid && (
          <div className="text-center mb-8">
            <h1 className="text-4xl font-semibold mb-8 pb-2 inline-block border-b-[3px] border-primary">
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
                <TableCell>{order.recipientEmail}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.NAME')}
                </TableCell>
                <TableCell>{order.recipientName}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.RECIPIENT_PHONE')}
                </TableCell>
                <TableCell>{order.recipientPhone}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.RECIPIENT_ADDRESS')}
                </TableCell>
                <TableCell>{order.recipientAddress}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">
                  {t('CHECKOUT.PAYMENT_STATUS')}
                </TableCell>
                <TableCell>
                  {isPaid ? (
                    <span className="text-green-600">{t('CHECKOUT.PAID')}</span>
                  ) : (
                    <span>{t('CHECKOUT.NOT_PAID')}</span>
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end gap-2">
          {isPaid ? (
            <>
              <Button asChild variant="outline">
                <Link href="/">{t('CHECKOUT.BACK_HOME')}</Link>
              </Button>
              <Button asChild>
                <Link href="/category">{t('CHECKOUT.CONTINUE_SHOPPING')}</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link href="/">{t('CHECKOUT.CANCEL_PURCHASE')}</Link>
              </Button>
              <Button type="submit">{t('CHECKOUT.CONFIRM_PAYMENT')}</Button>
            </>
          )}
        </div>
      </form>
    </div>
  )
}

export default CustomerCheckoutContent
