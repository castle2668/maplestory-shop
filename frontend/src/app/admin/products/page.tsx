'use client'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Pagination from '@/components/shared/Pagination'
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
    origin_price: 0,
    price: 0,
    unit: '',
    description: '',
    content: '',
    imageUrl: '',
    is_enabled: true,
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
        origin_price: 0,
        price: 0,
        unit: '',
        description: '',
        content: '',
        imageUrl: '',
        is_enabled: true,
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
      getProducts(pagination?.current_page || 1)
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
      getProducts(pagination?.current_page || 1)
    } catch (error) {
      updateMessage(t('ADMIN.PRODUCTS.DELETE_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  return (
    <Container sx={{ py: 5 }}>
      <Box sx={{ textAlign: 'right', mb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => handleOpen(false)}
        >
          {t('ADMIN.PRODUCTS.CREATE_NEW')}
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.PRODUCTS.CATEGORY')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.PRODUCTS.TITLE')}
              </TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.PRODUCTS.ORIGINAL_PRICE')}
              </TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.PRODUCTS.PRICE')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.PRODUCTS.STATUS')}
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                {t('ADMIN.PRODUCTS.EDIT')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.category}</TableCell>
                <TableCell>{item.title}</TableCell>
                <TableCell align="right">
                  {formatCurrency(item.origin_price)}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(item.price)}
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      item.is_enabled
                        ? t('ADMIN.PRODUCTS.ENABLED')
                        : t('ADMIN.PRODUCTS.DISABLED')
                    }
                    color={item.is_enabled ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpen(true, item)}
                    >
                      {t('ADMIN.PRODUCTS.EDIT')}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(item.id)}
                    >
                      {t('ADMIN.PRODUCTS.DELETE')}
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {pagination && (
        <Pagination
          pagination={pagination}
          onChange={page => getProducts(page)}
        />
      )}

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>
          {isEdit
            ? t('ADMIN.PRODUCTS.EDIT_PRODUCT')
            : t('ADMIN.PRODUCTS.CREATE_NEW')}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.PRODUCT_NAME')}
            value={currentProduct.title}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, title: e.target.value })
            }
            sx={{ mb: 2, mt: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>{t('ADMIN.PRODUCTS.CATEGORY')}</InputLabel>
            <Select
              value={currentProduct.category}
              onChange={e =>
                setCurrentProduct({
                  ...currentProduct,
                  category: e.target.value,
                })
              }
              label={t('ADMIN.PRODUCTS.CATEGORY')}
            >
              <MenuItem value="熱銷商品">{t('CATEGORY.HOT')}</MenuItem>
              <MenuItem value="最新商品">{t('CATEGORY.NEW')}</MenuItem>
              <MenuItem value="楓葉武器">{t('CATEGORY.MAPLE_WEAPON')}</MenuItem>
              <MenuItem value="楓葉防具">{t('CATEGORY.MAPLE_ARMOR')}</MenuItem>
              <MenuItem value="不速之客">
                {t('CATEGORY.UNWELCOME_GUEST')}
              </MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.ORIGINAL_PRICE')}
            type="number"
            value={currentProduct.origin_price}
            onChange={e =>
              setCurrentProduct({
                ...currentProduct,
                origin_price: Number(e.target.value),
              })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.PRICE')}
            type="number"
            value={currentProduct.price}
            onChange={e =>
              setCurrentProduct({
                ...currentProduct,
                price: Number(e.target.value),
              })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.UNIT')}
            value={currentProduct.unit}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, unit: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.IMAGE_URL')}
            value={currentProduct.imageUrl}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, imageUrl: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.DESCRIPTION')}
            multiline
            rows={3}
            value={currentProduct.content}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, content: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label={t('ADMIN.PRODUCTS.SPECS')}
            multiline
            rows={3}
            value={currentProduct.description}
            onChange={e =>
              setCurrentProduct({
                ...currentProduct,
                description: e.target.value,
              })
            }
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth>
            <InputLabel>{t('ADMIN.PRODUCTS.STATUS')}</InputLabel>
            <Select
              value={currentProduct.is_enabled ? 1 : 0}
              onChange={e =>
                setCurrentProduct({
                  ...currentProduct,
                  is_enabled: e.target.value === 1,
                })
              }
              label={t('ADMIN.PRODUCTS.STATUS')}
            >
              <MenuItem value={1}>{t('ADMIN.PRODUCTS.ENABLED')}</MenuItem>
              <MenuItem value={0}>{t('ADMIN.PRODUCTS.DISABLED')}</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>{t('COMMON.CANCEL')}</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEdit ? t('ADMIN.PRODUCTS.UPDATE') : t('ADMIN.PRODUCTS.CREATE')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default AdminProducts
