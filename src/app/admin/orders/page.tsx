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

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import { apiAdminGetOrder } from '@/lib/api'
import { formatCurrency } from '@/utils/currency'

export default function AdminOrders() {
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
      updateMessage('取得訂單列表失敗', 'danger')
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
        訂單列表
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>訂單編號</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>購買人</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>購買品項</TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                訂單金額
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>付款狀態</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>建立時間</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell>{order.id}</TableCell>
                <TableCell>{order.user?.name}</TableCell>
                <TableCell>
                  {order.products?.map((p: any) => p.product.title).join(', ')}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(order.total)}
                </TableCell>
                <TableCell>
                  <Chip
                    label={order.is_paid ? '已付款' : '未付款'}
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
