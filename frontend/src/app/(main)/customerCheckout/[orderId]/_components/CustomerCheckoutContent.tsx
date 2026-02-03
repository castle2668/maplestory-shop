'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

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
    <Container sx={{ py: 5 }}>
      {!order.is_paid ? (
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 600,
              mb: 4,
              pb: 2,
              display: 'inline-block',
              borderBottom: '3px solid #c1170c',
            }}
          >
            {t('CHECKOUT.CONFIRM_ORDER')}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 600,
              mb: 4,
              pb: 2,
              display: 'inline-block',
              borderBottom: '3px solid #c1170c',
            }}
          >
            {t('CHECKOUT.PAYMENT_COMPLETE')}
          </Typography>
          <Typography variant="h6" sx={{ mb: 4 }}>
            {t('CHECKOUT.THANK_YOU')}
          </Typography>
        </Box>
      )}

      {order.is_paid && (
        <Box
          sx={{
            backgroundImage: 'url(/images/Banner/thanks.jpg)',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center center',
            height: { xs: 300, md: 500 },
            mb: 4,
          }}
        />
      )}

      <Box
        component="form"
        onSubmit={e => {
          e.preventDefault()
          handlePayOrder()
        }}
      >
        {!order.is_paid && (
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {t('CART.PRODUCT_NAME')}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {t('CART.QUANTITY')}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {t('CHECKOUT.UNIT_PRICE')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.isArray(order.products) &&
                  order.products.length > 0 &&
                  order.products.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.product?.title}</TableCell>
                      <TableCell>
                        {item.qty}/{item.product?.unit}
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(item.final_total)}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={2} align="right">
                    <Typography fontWeight="bold">
                      {t('CHECKOUT.TOTAL')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    {formatCurrency(order.total)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {!order.is_paid && (
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 600,
                mb: 4,
                pb: 2,
                display: 'inline-block',
                borderBottom: '3px solid #c1170c',
              }}
            >
              {t('CHECKOUT.ORDER_INFO')}
            </Typography>
          </Box>
        )}

        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  {t('CHECKOUT.EMAIL')}
                </TableCell>
                <TableCell>{order.user?.email}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  {t('CHECKOUT.NAME')}
                </TableCell>
                <TableCell>{order.user?.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  {t('CHECKOUT.RECIPIENT_PHONE')}
                </TableCell>
                <TableCell>{order.user?.tel}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  {t('CHECKOUT.RECIPIENT_ADDRESS')}
                </TableCell>
                <TableCell>{order.user?.address}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  {t('CHECKOUT.PAYMENT_STATUS')}
                </TableCell>
                <TableCell>
                  {!order.is_paid ? (
                    <Typography>{t('CHECKOUT.NOT_PAID')}</Typography>
                  ) : (
                    <Typography color="success.main">
                      {t('CHECKOUT.PAID')}
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ textAlign: 'right' }}>
          {!order.is_paid ? (
            <>
              <Button
                component={Link}
                href="/"
                variant="outlined"
                color="primary"
              >
                {t('CHECKOUT.CANCEL_PURCHASE')}
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handlePayOrder}
                sx={{ ml: 2 }}
              >
                {t('CHECKOUT.CONFIRM_PAYMENT')}
              </Button>
            </>
          ) : (
            <>
              <Button
                component={Link}
                href="/"
                variant="outlined"
                color="primary"
              >
                {t('CHECKOUT.BACK_HOME')}
              </Button>
              <Button
                component={Link}
                href="/category"
                variant="contained"
                color="primary"
                sx={{ ml: 2 }}
              >
                {t('CHECKOUT.CONTINUE_SHOPPING')}
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Container>
  )
}

export default CustomerCheckoutContent
