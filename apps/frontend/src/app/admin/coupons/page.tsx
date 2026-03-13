'use client'

import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  apiAdminAddCoupon,
  apiAdminDeleteCoupon,
  apiAdminGetCoupon,
  apiAdminUpdateCoupon,
} from '@/lib/apiClient'

const AdminCoupons = () => {
  const { t } = useTranslation()
  const { updateLoading, updateMessage } = useGlobal()
  const [coupons, setCoupons] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentCoupon, setCurrentCoupon] = useState<any>({
    title: '',
    code: '',
    percent: 0,
    dueDate: '',
    isEnabled: true,
  })

  useEffect(() => {
    getCoupons(1)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getCoupons = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetCoupon(page)
      setCoupons(response.data.coupons)
      setPagination(response.data.pagination)
    } catch (error) {
      updateMessage(t('ADMIN.COUPONS.FETCH_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleOpen = (edit: boolean, coupon?: any) => {
    setIsEdit(edit)
    if (edit && coupon) {
      setCurrentCoupon(coupon)
    } else {
      setCurrentCoupon({
        title: '',
        code: '',
        percent: 0,
        dueDate: '',
        isEnabled: true,
      })
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const handleSubmit = async () => {
    try {
      updateLoading(true)
      if (isEdit) {
        await apiAdminUpdateCoupon(currentCoupon.id, { data: currentCoupon })
        updateMessage(t('ADMIN.COUPONS.UPDATE_SUCCESS'), 'success')
      } else {
        await apiAdminAddCoupon({ data: currentCoupon })
        updateMessage(t('ADMIN.COUPONS.CREATE_SUCCESS'), 'success')
      }
      handleClose()
      getCoupons(pagination?.page || 1)
    } catch (error) {
      updateMessage(t('ADMIN.COUPONS.OPERATION_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('ADMIN.COUPONS.CONFIRM_DELETE'))) return
    try {
      updateLoading(true)
      await apiAdminDeleteCoupon(id)
      updateMessage(t('ADMIN.COUPONS.DELETE_SUCCESS'), 'success')
      getCoupons(pagination?.page || 1)
    } catch (error) {
      updateMessage(t('ADMIN.COUPONS.DELETE_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
      <div className="mb-4 text-right">
        <Button onClick={() => handleOpen(false)}>
          {t('ADMIN.COUPONS.CREATE_NEW')}
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.COUPONS.TITLE')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.COUPONS.CODE')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.COUPONS.DISCOUNT')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.COUPONS.DUE_DATE')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.COUPONS.STATUS')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.COUPONS.EDIT')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map(coupon => (
              <TableRow key={coupon.id}>
                <TableCell>{coupon.title}</TableCell>
                <TableCell>{coupon.code}</TableCell>
                <TableCell>{coupon.percent}%</TableCell>
                <TableCell>
                  {coupon.dueDate
                    ? dayjs(coupon.dueDate).format('YYYY-MM-DD HH:mm:ss')
                    : '-'}
                </TableCell>
                <TableCell>
                  <Badge variant={coupon.isEnabled ? 'default' : 'secondary'}>
                    {coupon.isEnabled
                      ? t('ADMIN.COUPONS.ENABLED')
                      : t('ADMIN.COUPONS.DISABLED')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpen(true, coupon)}
                    >
                      {t('ADMIN.COUPONS.EDIT')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(coupon.id)}
                    >
                      {t('ADMIN.COUPONS.DELETE')}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <Pagination
          pagination={pagination}
          onChange={page => getCoupons(page)}
        />
      )}

      <Dialog open={open} onOpenChange={open => !open && handleClose()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {isEdit
                ? t('ADMIN.COUPONS.EDIT_COUPON')
                : t('ADMIN.COUPONS.CREATE_NEW')}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">{t('ADMIN.COUPONS.TITLE')}</Label>
              <Input
                id="title"
                value={currentCoupon.title}
                onChange={e =>
                  setCurrentCoupon({ ...currentCoupon, title: e.target.value })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="code">{t('ADMIN.COUPONS.CODE')}</Label>
              <Input
                id="code"
                value={currentCoupon.code}
                onChange={e =>
                  setCurrentCoupon({ ...currentCoupon, code: e.target.value })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="percent">
                {t('ADMIN.COUPONS.DISCOUNT_PERCENT')}
              </Label>
              <Input
                id="percent"
                type="number"
                value={currentCoupon.percent}
                onChange={e =>
                  setCurrentCoupon({
                    ...currentCoupon,
                    percent: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dueDate">{t('ADMIN.COUPONS.DUE_DATE')}</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={
                  currentCoupon.dueDate
                    ? dayjs(currentCoupon.dueDate).format('YYYY-MM-DDTHH:mm')
                    : ''
                }
                onChange={e => {
                  // datetime-local 輸入的是本地時間字串 (例如: "2024-12-31T23:59")
                  // new Date() 會自動將本地時間轉換為 UTC timestamp
                  // 我們需要儲存 UTC timestamp (秒)
                  const localDate = new Date(e.target.value)
                  // 轉換為 UTC timestamp (秒)
                  const utcTimestamp = Math.floor(localDate.getTime() / 1000)
                  setCurrentCoupon({
                    ...currentCoupon,
                    dueDate: utcTimestamp,
                  })
                }}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>
              {t('COMMON.CANCEL')}
            </Button>
            <Button onClick={handleSubmit}>
              {isEdit ? t('ADMIN.COUPONS.UPDATE') : t('ADMIN.COUPONS.CREATE')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminCoupons
