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

import Pagination from '@/components/shared/Pagination'
import { useGlobal } from '@/contexts/GlobalContext'
import {
  apiAdminAddProduct,
  apiAdminDeleteProduct,
  apiAdminGetProducts,
  apiAdminUpdateProduct,
} from '@/lib/api'
import { formatCurrency } from '@/utils/currency'

const AdminProducts = () => {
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
      updateMessage('取得產品列表失敗', 'danger')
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
        updateMessage('產品更新成功', 'success')
      } else {
        await apiAdminAddProduct({ data: currentProduct })
        updateMessage('產品建立成功', 'success')
      }
      handleClose()
      getProducts(pagination?.current_page || 1)
    } catch (error) {
      updateMessage('操作失敗', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此產品嗎？')) return
    try {
      updateLoading(true)
      await apiAdminDeleteProduct(id)
      updateMessage('產品刪除成功', 'success')
      getProducts(pagination?.current_page || 1)
    } catch (error) {
      updateMessage('刪除失敗', 'danger')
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
          建立新產品
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>分類</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>品名</TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                原價
              </TableCell>
              <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                售價
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>狀態</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>編輯</TableCell>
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
                    label={item.is_enabled ? '啟用' : '未啟用'}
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
                      編輯
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(item.id)}
                    >
                      刪除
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
        <DialogTitle>{isEdit ? '編輯產品' : '建立新產品'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="產品名稱"
            value={currentProduct.title}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, title: e.target.value })
            }
            sx={{ mb: 2, mt: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>分類</InputLabel>
            <Select
              value={currentProduct.category}
              onChange={e =>
                setCurrentProduct({
                  ...currentProduct,
                  category: e.target.value,
                })
              }
              label="分類"
            >
              <MenuItem value="熱銷商品">熱銷商品</MenuItem>
              <MenuItem value="最新商品">最新商品</MenuItem>
              <MenuItem value="楓葉武器">楓葉武器</MenuItem>
              <MenuItem value="楓葉防具">楓葉防具</MenuItem>
              <MenuItem value="不速之客">不速之客</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="原價"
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
            label="售價"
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
            label="單位"
            value={currentProduct.unit}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, unit: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="圖片網址"
            value={currentProduct.imageUrl}
            onChange={e =>
              setCurrentProduct({ ...currentProduct, imageUrl: e.target.value })
            }
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="商品描述"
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
            label="商品規格"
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
            <InputLabel>狀態</InputLabel>
            <Select
              value={currentProduct.is_enabled ? 1 : 0}
              onChange={e =>
                setCurrentProduct({
                  ...currentProduct,
                  is_enabled: e.target.value === 1,
                })
              }
              label="狀態"
            >
              <MenuItem value={1}>啟用</MenuItem>
              <MenuItem value={0}>未啟用</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>取消</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEdit ? '更新' : '建立'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default AdminProducts
