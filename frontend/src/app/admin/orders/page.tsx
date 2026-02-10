'use client'

import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import { apiAdminGetOrder } from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

export default function AdminOrders() {
  const { t } = useTranslation()
  const { updateLoading, updateMessage } = useGlobal()
  const [orders, setOrders] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)

  useEffect(() => {
    getOrders(1)
  }, [])

  const getOrders = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetOrder(page)
      setOrders(response.data.orders)
      setPagination(response.data.pagination)
    } catch (error) {
      updateMessage(t('ADMIN.ORDERS.FETCH_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <Container sx={{ py: 5 }}>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 600,
          mb: 4,
          pb: 2,
          display: 'inline-block',
          borderBottom: '3px solid #c1170c',
        }}
      >
        {t('ADMIN.ORDERS.TITLE')}
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.ORDERS.ORDER_ID')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.ORDERS.BUYER')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.ORDERS.ITEMS')}
              </TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.ORDERS.AMOUNT')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.ORDERS.PAYMENT_STATUS')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.ORDERS.CREATED_AT')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>
                  <Typography variant="body2">{order.user?.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {order.user?.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  {order.products?.map((p: any) => p.product.title).join(', ')}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(order.total)}
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      order.is_paid
                        ? t('ADMIN.ORDERS.PAID')
                        : t('ADMIN.ORDERS.UNPAID')
                    }
                    color={order.is_paid ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {order.createdAt
                    ? dayjs(order.createdAt).format('YYYY-MM-DD HH:mm:ss')
                    : '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {pagination && (
        <Pagination
          pagination={pagination}
          onChange={page => getOrders(page)}
        />
      )}
    </Container>
  )
}
