'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'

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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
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

const couponFormSchema = z.object({
  title: z.string().min(1, '請輸入優惠券名稱'),
  code: z.string().min(1, '請輸入優惠券代碼'),
  percent: z.number().int().min(1, '折扣最少 1%').max(100, '折扣最多 100%'),
  dueDateInput: z.string().min(1, '請選擇到期日'),
  isEnabled: z.boolean(),
})

type CouponFormValues = z.infer<typeof couponFormSchema>

const defaultCouponValues: CouponFormValues = {
  title: '',
  code: '',
  percent: 0,
  dueDateInput: '',
  isEnabled: true,
}

const AdminCoupons = () => {
  const { t } = useTranslation()
  const { updateLoading, updateMessage } = useGlobal()
  const [coupons, setCoupons] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: defaultCouponValues,
  })

  const getCoupons = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetCoupon(page)
      setCoupons(response.data.coupons)
      setPagination(response.data.pagination)
    } catch {
      updateMessage(t('ADMIN.COUPONS.FETCH_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 進頁面時抓第一頁資料，同步開啟 loading 是預期行為
    void getCoupons(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleOpen = (edit: boolean, coupon?: any) => {
    setIsEdit(edit)
    if (edit && coupon) {
      setEditId(coupon.id)
      const dueDateValue =
        typeof coupon.dueDate === 'number'
          ? coupon.dueDate * 1000
          : coupon.dueDate
      const dueDateInput = coupon.dueDate
        ? dayjs(dueDateValue).format('YYYY-MM-DDTHH:mm')
        : ''
      form.reset({
        title: coupon.title ?? '',
        code: coupon.code ?? '',
        percent: coupon.percent ?? 0,
        dueDateInput,
        isEnabled: coupon.isEnabled ?? true,
      })
    } else {
      setEditId(null)
      form.reset(defaultCouponValues)
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    form.reset(defaultCouponValues)
  }

  const onSubmit = async (values: CouponFormValues) => {
    const dueDate = Math.floor(new Date(values.dueDateInput).getTime() / 1000)
    const payload = {
      title: values.title,
      code: values.code,
      percent: values.percent,
      dueDate,
      isEnabled: values.isEnabled,
    }

    try {
      updateLoading(true)
      if (isEdit && editId) {
        await apiAdminUpdateCoupon(editId, { data: payload })
        updateMessage(t('ADMIN.COUPONS.UPDATE_SUCCESS'), 'success')
      } else {
        await apiAdminAddCoupon({ data: payload })
        updateMessage(t('ADMIN.COUPONS.CREATE_SUCCESS'), 'success')
      }
      handleClose()
      // 等清單重抓完，finally 才關 loading
      await getCoupons(pagination?.page || 1)
    } catch {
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
      // 等清單重抓完，finally 才關 loading
      await getCoupons(pagination?.page || 1)
    } catch {
      updateMessage(t('ADMIN.COUPONS.DELETE_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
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
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEdit
                ? t('ADMIN.COUPONS.EDIT_COUPON')
                : t('ADMIN.COUPONS.CREATE_NEW')}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex min-h-0 flex-col"
            >
              <div className="flex flex-col gap-4 overflow-y-auto py-2">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.COUPONS.TITLE')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.COUPONS.CODE')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="percent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t('ADMIN.COUPONS.DISCOUNT_PERCENT')}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={e =>
                            field.onChange(e.target.valueAsNumber || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="dueDateInput"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.COUPONS.DUE_DATE')}</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter className="shrink-0 border-t pt-4">
                <Button type="button" variant="outline" onClick={handleClose}>
                  {t('COMMON.CANCEL')}
                </Button>
                <Button type="submit">
                  {isEdit
                    ? t('ADMIN.COUPONS.UPDATE')
                    : t('ADMIN.COUPONS.CREATE')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminCoupons
