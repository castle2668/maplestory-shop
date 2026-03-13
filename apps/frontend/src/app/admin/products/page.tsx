'use client'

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
import { useGlobal } from '@/contexts/GlobalContext'
import {
  apiAdminAddProduct,
  apiAdminDeleteProduct,
  apiAdminGetProducts,
  apiAdminUpdateProduct,
} from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

const AdminProducts = () => {
  const { t } = useTranslation()
  const { updateLoading, updateMessage } = useGlobal()
  const [products, setProducts] = useState<any[]>([])
  const [pagination, setPagination] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentProduct, setCurrentProduct] = useState<any>({
    title: '',
    category: '',
    originPrice: 0,
    price: 0,
    unit: '',
    description: '',
    content: '',
    imageUrl: '',
    isEnabled: true,
  })

  useEffect(() => {
    getProducts(1)
  }, [])

  const getProducts = async (page = 1) => {
    try {
      updateLoading(true)
      const response = await apiAdminGetProducts(page)
      setProducts(response.data.products)
      setPagination(response.data.pagination)
    } catch (error) {
      updateMessage(t('ADMIN.PRODUCTS.FETCH_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleOpen = (edit: boolean, product?: any) => {
    setIsEdit(edit)
    if (edit && product) {
      setCurrentProduct(product)
    } else {
      setCurrentProduct({
        title: '',
        category: '',
        originPrice: 0,
        price: 0,
        unit: '',
        description: '',
        content: '',
        imageUrl: '',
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
        await apiAdminUpdateProduct(currentProduct.id, { data: currentProduct })
        updateMessage(t('ADMIN.PRODUCTS.UPDATE_SUCCESS'), 'success')
      } else {
        await apiAdminAddProduct({ data: currentProduct })
        updateMessage(t('ADMIN.PRODUCTS.CREATE_SUCCESS'), 'success')
      }
      handleClose()
      getProducts(pagination?.page || 1)
    } catch (error) {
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
      getProducts(pagination?.page || 1)
    } catch (error) {
      updateMessage(t('ADMIN.PRODUCTS.DELETE_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isEdit
                ? t('ADMIN.PRODUCTS.EDIT_PRODUCT')
                : t('ADMIN.PRODUCTS.CREATE_NEW')}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">{t('ADMIN.PRODUCTS.PRODUCT_NAME')}</Label>
              <Input
                id="title"
                value={currentProduct.title}
                onChange={e =>
                  setCurrentProduct({
                    ...currentProduct,
                    title: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t('ADMIN.PRODUCTS.CATEGORY')}</Label>
              <Select
                value={currentProduct.category}
                onValueChange={value =>
                  setCurrentProduct({ ...currentProduct, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('ADMIN.PRODUCTS.CATEGORY')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="熱銷商品">{t('CATEGORY.HOT')}</SelectItem>
                  <SelectItem value="最新商品">{t('CATEGORY.NEW')}</SelectItem>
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
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="originPrice">
                {t('ADMIN.PRODUCTS.ORIGINAL_PRICE')}
              </Label>
              <Input
                id="originPrice"
                type="number"
                value={currentProduct.originPrice}
                onChange={e =>
                  setCurrentProduct({
                    ...currentProduct,
                    originPrice: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="price">{t('ADMIN.PRODUCTS.PRICE')}</Label>
              <Input
                id="price"
                type="number"
                value={currentProduct.price}
                onChange={e =>
                  setCurrentProduct({
                    ...currentProduct,
                    price: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="unit">{t('ADMIN.PRODUCTS.UNIT')}</Label>
              <Input
                id="unit"
                value={currentProduct.unit}
                onChange={e =>
                  setCurrentProduct({ ...currentProduct, unit: e.target.value })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="imageUrl">{t('ADMIN.PRODUCTS.IMAGE_URL')}</Label>
              <Input
                id="imageUrl"
                value={currentProduct.imageUrl}
                onChange={e =>
                  setCurrentProduct({
                    ...currentProduct,
                    imageUrl: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="content">{t('ADMIN.PRODUCTS.DESCRIPTION')}</Label>
              <textarea
                id="content"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={currentProduct.content}
                onChange={e =>
                  setCurrentProduct({
                    ...currentProduct,
                    content: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">{t('ADMIN.PRODUCTS.SPECS')}</Label>
              <textarea
                id="description"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={currentProduct.description}
                onChange={e =>
                  setCurrentProduct({
                    ...currentProduct,
                    description: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{t('ADMIN.PRODUCTS.STATUS')}</Label>
              <Select
                value={currentProduct.isEnabled ? '1' : '0'}
                onValueChange={value =>
                  setCurrentProduct({
                    ...currentProduct,
                    isEnabled: value === '1',
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">
                    {t('ADMIN.PRODUCTS.ENABLED')}
                  </SelectItem>
                  <SelectItem value="0">
                    {t('ADMIN.PRODUCTS.DISABLED')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>
              {t('COMMON.CANCEL')}
            </Button>
            <Button onClick={handleSubmit}>
              {isEdit ? t('ADMIN.PRODUCTS.UPDATE') : t('ADMIN.PRODUCTS.CREATE')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminProducts
