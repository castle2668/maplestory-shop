'use client'

import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useGlobal } from '@/contexts/GlobalContext'
import { apiAdminGetOrder } from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

export default function AdminOrders() {
  const { t } = useTranslation()
  const { updateLoading, updateMessage } = useGlobal()
  const [orders, setOrders] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)

  const getOrders = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetOrder(page)
      setOrders(response.data.orders)
      setPagination(response.data.pagination)
    } catch {
      updateMessage(t('ADMIN.ORDERS.FETCH_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 進頁面時抓第一頁資料，同步開啟 loading 是預期行為
    void getOrders(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="container mx-auto px-4 py-10">
      <h4 className="mb-8 inline-block border-b-[3px] border-primary pb-2 text-2xl font-semibold">
        {t('ADMIN.ORDERS.TITLE')}
      </h4>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.ORDERS.ORDER_ID')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.ORDERS.BUYER')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.ORDERS.ITEMS')}
              </TableHead>
              <TableHead className="whitespace-nowrap text-right">
                {t('ADMIN.ORDERS.AMOUNT')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.ORDERS.PAYMENT_STATUS')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.ORDERS.CREATED_AT')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell
                  className="max-w-[120px] truncate font-mono text-xs"
                  title={order.id}
                >
                  {order.id}
                </TableCell>
                <TableCell>
                  <p className="text-sm">{order.user?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.user?.email}
                  </p>
                </TableCell>
                <TableCell>
                  {order.items?.map((p: any) => p.product?.title).join(', ')}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(order.total)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={order.status === 'PAID' ? 'default' : 'secondary'}
                  >
                    {order.status === 'PAID'
                      ? t('ADMIN.ORDERS.PAID')
                      : t('ADMIN.ORDERS.UNPAID')}
                  </Badge>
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
      </div>

      {pagination && (
        <Pagination
          pagination={pagination}
          onChange={page => getOrders(page)}
        />
      )}
    </div>
  )
}
