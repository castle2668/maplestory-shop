'use client'

import { zodResolver } from '@hookform/resolvers/zod'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useGlobal } from '@/contexts/GlobalContext'
import {
  apiAdminAddProduct,
  apiAdminDeleteProduct,
  apiAdminGetProducts,
  apiAdminUpdateProduct,
} from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

const productFormSchema = z.object({
  title: z.string().min(1, '請輸入商品名稱'),
  category: z.string().min(1, '請選擇分類'),
  originPrice: z.number().min(0, '原價不能為負數'),
  price: z.number().min(0, '售價不能為負數'),
  unit: z.string().min(1, '請輸入單位'),
  imageUrl: z.string(),
  content: z.string(),
  description: z.string(),
  isEnabled: z.boolean(),
})

type ProductFormValues = z.infer<typeof productFormSchema>

const defaultProductValues: ProductFormValues = {
  title: '',
  category: '',
  originPrice: 0,
  price: 0,
  unit: '',
  imageUrl: '',
  content: '',
  description: '',
  isEnabled: true,
}

const AdminProducts = () => {
  const { t } = useTranslation()
  const { updateLoading, updateMessage } = useGlobal()
  const [products, setProducts] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: defaultProductValues,
  })

  const getProducts = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetProducts(page)
      setProducts(response.data.products)
      setPagination(response.data.pagination)
    } catch {
      updateMessage(t('ADMIN.PRODUCTS.FETCH_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 進頁面時抓第一頁資料，同步開啟 loading 是預期行為
    void getProducts(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleOpen = (edit: boolean, product?: any) => {
    setIsEdit(edit)
    if (edit && product) {
      setEditId(product.id)
      form.reset({
        title: product.title ?? '',
        category: product.category ?? '',
        originPrice: product.originPrice ?? 0,
        price: product.price ?? 0,
        unit: product.unit ?? '',
        imageUrl: product.imageUrl ?? '',
        content: product.content ?? '',
        description: product.description ?? '',
        isEnabled: product.isEnabled ?? true,
      })
    } else {
      setEditId(null)
      form.reset(defaultProductValues)
    }
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    form.reset(defaultProductValues)
  }

  const onSubmit = async (values: ProductFormValues) => {
    try {
      updateLoading(true)
      if (isEdit && editId) {
        await apiAdminUpdateProduct(editId, { data: values })
        updateMessage(t('ADMIN.PRODUCTS.UPDATE_SUCCESS'), 'success')
      } else {
        await apiAdminAddProduct({ data: values })
        updateMessage(t('ADMIN.PRODUCTS.CREATE_SUCCESS'), 'success')
      }
      handleClose()
      // 等清單重抓完，finally 才關 loading
      await getProducts(pagination?.page || 1)
    } catch {
      updateMessage(t('ADMIN.PRODUCTS.OPERATION_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('ADMIN.PRODUCTS.CONFIRM_DELETE'))) return
    try {
      updateLoading(true)
      await apiAdminDeleteProduct(id)
      updateMessage(t('ADMIN.PRODUCTS.DELETE_SUCCESS'), 'success')
      // 等清單重抓完，finally 才關 loading
      await getProducts(pagination?.page || 1)
    } catch {
      updateMessage(t('ADMIN.PRODUCTS.DELETE_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-4 text-right">
        <Button onClick={() => handleOpen(false)}>
          {t('ADMIN.PRODUCTS.CREATE_NEW')}
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.PRODUCTS.CATEGORY')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.PRODUCTS.TITLE')}
              </TableHead>
              <TableHead className="whitespace-nowrap text-right">
                {t('ADMIN.PRODUCTS.ORIGINAL_PRICE')}
              </TableHead>
              <TableHead className="whitespace-nowrap text-right">
                {t('ADMIN.PRODUCTS.PRICE')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.PRODUCTS.STATUS')}
              </TableHead>
              <TableHead className="whitespace-nowrap">
                {t('ADMIN.PRODUCTS.EDIT')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.category}</TableCell>
                <TableCell>{item.title}</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(item.originPrice)}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(item.price)}
                </TableCell>
                <TableCell>
                  <Badge variant={item.isEnabled ? 'default' : 'secondary'}>
                    {item.isEnabled
                      ? t('ADMIN.PRODUCTS.ENABLED')
                      : t('ADMIN.PRODUCTS.DISABLED')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpen(true, item)}
                    >
                      {t('ADMIN.PRODUCTS.EDIT')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(item.id)}
                    >
                      {t('ADMIN.PRODUCTS.DELETE')}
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
          onChange={page => getProducts(page)}
        />
      )}

      <Dialog open={open} onOpenChange={open => !open && handleClose()}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {isEdit
                ? t('ADMIN.PRODUCTS.EDIT_PRODUCT')
                : t('ADMIN.PRODUCTS.CREATE_NEW')}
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
                      <FormLabel>{t('ADMIN.PRODUCTS.PRODUCT_NAME')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.CATEGORY')}</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t('ADMIN.PRODUCTS.CATEGORY')}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="熱銷商品">
                            {t('CATEGORY.HOT')}
                          </SelectItem>
                          <SelectItem value="最新商品">
                            {t('CATEGORY.NEW')}
                          </SelectItem>
                          <SelectItem value="楓葉武器">
                            {t('CATEGORY.MAPLE_WEAPON')}
                          </SelectItem>
                          <SelectItem value="楓葉防具">
                            {t('CATEGORY.MAPLE_ARMOR')}
                          </SelectItem>
                          <SelectItem value="不速之客">
                            {t('CATEGORY.UNWELCOME_GUEST')}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="originPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t('ADMIN.PRODUCTS.ORIGINAL_PRICE')}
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
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.PRICE')}</FormLabel>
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
                  name="unit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.UNIT')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.IMAGE_URL')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.DESCRIPTION')}</FormLabel>
                      <FormControl>
                        <Textarea rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.SPECS')}</FormLabel>
                      <FormControl>
                        <Textarea rows={3} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isEnabled"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('ADMIN.PRODUCTS.STATUS')}</FormLabel>
                      <Select
                        value={field.value ? '1' : '0'}
                        onValueChange={val => field.onChange(val === '1')}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">
                            {t('ADMIN.PRODUCTS.ENABLED')}
                          </SelectItem>
                          <SelectItem value="0">
                            {t('ADMIN.PRODUCTS.DISABLED')}
                          </SelectItem>
                        </SelectContent>
                      </Select>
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
                    ? t('ADMIN.PRODUCTS.UPDATE')
                    : t('ADMIN.PRODUCTS.CREATE')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminProducts
