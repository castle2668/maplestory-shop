'use client'

import {
  Box,
  Button,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'

import { useGlobal } from '@/contexts/GlobalContext'
import { apiGetOrder, apiPayOrder } from '@/lib/api'
import { formatCurrency } from '@/utils/currency'

interface CustomerCheckoutPageProps {
  orderId: string
}

export default function CustomerCheckoutPage({
  orderId,
}: CustomerCheckoutPageProps) {
  const { updateLoading, updateMessage } = useGlobal()
  const [order, setOrder] = useState<any>({ user: {}, products: [] })

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        updateLoading(true)
        const response = await apiGetOrder(orderId)
        setOrder(response.data.order)
      } catch (_error) {
        console.error('Failed to fetch order:', _error)
      } finally {
        updateLoading(false)
      }
    }
    fetchOrder()
  }, [orderId, updateLoading])

  const handlePayOrder = async () => {
    try {
      updateLoading(true)
      const response = await apiPayOrder(orderId)
      if (response.data.success) {
        const orderResponse = await apiGetOrder(orderId)
        setOrder(orderResponse.data.order)
        updateMessage('已完成付款！', 'success')
      }
    } catch (_error) {
      updateMessage('付款失敗', 'danger')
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
            確認訂單
          </Typography>
        </Box>
      ) : (
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 600,
              mb: 3,
              pb: 2,
              display: 'inline-block',
              borderBottom: '3px solid #c1170c',
            }}
          >
            付款完成
          </Typography>
          <Typography variant="h6" sx={{ mb: 3 }}>
            感謝您的購買，我們將會盡快出貨！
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
            mb: 3,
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
          <TableContainer component={Paper} sx={{ mb: 5 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>商品名稱</TableCell>
                  <TableCell>數量</TableCell>
                  <TableCell align="right">單價</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.products?.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.product.title}</TableCell>
                    <TableCell>
                      {item.qty}/{item.product.unit}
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
                    <Typography fontWeight="bold">總計</Typography>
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
              訂單資訊
            </Typography>
          </Box>
        )}

        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  Email
                </TableCell>
                <TableCell>{order.user?.email}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  姓名
                </TableCell>
                <TableCell>{order.user?.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  收件人電話
                </TableCell>
                <TableCell>{order.user?.tel}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  收件人地址
                </TableCell>
                <TableCell>{order.user?.address}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell component="th" sx={{ fontWeight: 'bold' }}>
                  付款狀態
                </TableCell>
                <TableCell>
                  {!order.is_paid ? (
                    <Typography>尚未付款</Typography>
                  ) : (
                    <Typography color="success.main">付款完成</Typography>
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
                取消購買
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handlePayOrder}
                sx={{ ml: 2 }}
              >
                確認付款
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
                回到首頁
              </Button>
              <Button
                component={Link}
                href="/category"
                variant="contained"
                color="primary"
                sx={{ ml: 2 }}
              >
                繼續逛逛
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Container>
  )
}
