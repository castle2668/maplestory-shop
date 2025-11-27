'use client'

import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import RemoveIcon from '@mui/icons-material/Remove'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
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
import Typography from '@mui/material/Typography'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useGlobal } from '@/contexts/GlobalContext'
import { apiCreateOrder } from '@/lib/api'
import { formatCurrency } from '@/utils/currency'

const CustomerOrder = () => {
  const router = useRouter()
  const {
    state,
    removeCart,
    addCouponCode,
    updateQty,
    updateQtyBySelect,
    updateLoading,
    updateMessage,
  } = useGlobal()
  const [couponCode, setCouponCode] = useState('')
  const [form, setForm] = useState({
    user: {
      name: '',
      email: '',
      tel: '',
      address: '',
    },
    message: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (
      !form.user.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.user.email)
    ) {
      newErrors.email = '請輸入有效的 Email'
    }
    if (!form.user.name) {
      newErrors.name = '請輸入收件人姓名'
    }
    if (!form.user.tel || !/^\d+$/.test(form.user.tel)) {
      newErrors.tel = '請輸入有效的電話號碼'
    }
    if (!form.user.address) {
      newErrors.address = '請輸入收件人地址'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) {
      updateMessage('請檢查表單欄位', 'warning')
      return
    }
    try {
      updateLoading(true)
      const response = await apiCreateOrder({ data: form })
      if (response.data.success) {
        router.push(`/customerCheckout/${response.data.orderId}`)
      }
    } catch {
      updateMessage('訂單建立失敗', 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const handleAddQty = (cid: string, pid: string, qty: number) => {
    const newQty = Number(qty) + 1
    updateQty(cid, pid, newQty)
  }

  const handleMinusQty = (cid: string, pid: string, qty: number) => {
    const newQty = Number(qty) - 1
    updateQty(cid, pid, newQty)
  }

  const handleSelectQty = (cid: string, pid: string, event: any) => {
    const newQty = Number(event.target.value)
    updateQtyBySelect(cid, pid, newQty)
  }

  return (
    <>
      <Container sx={{ py: 5 }}>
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
            購物車內容
          </Typography>
        </Box>

        {state.cart?.carts && state.cart.carts.length !== 0 ? (
          <Box sx={{ mb: 5 }}>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}></TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      商品名稱
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>數量</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      小計
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {state.cart?.carts?.map(item => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => removeCart(item.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        {item.product.title}
                        {item.coupon && (
                          <Typography variant="body2" color="success.main">
                            已套用優惠券
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <IconButton
                            size="small"
                            onClick={() =>
                              handleMinusQty(item.id, item.product.id, item.qty)
                            }
                            sx={{ display: { xs: 'none', sm: 'flex' } }}
                          >
                            <RemoveIcon />
                          </IconButton>
                          <FormControl size="small" sx={{ minWidth: 100 }}>
                            <Select
                              value={item.qty}
                              onChange={e =>
                                handleSelectQty(item.id, item.product.id, e)
                              }
                            >
                              {Array.from({ length: 10 }, (_, i) => i + 1).map(
                                num => (
                                  <MenuItem key={num} value={num}>
                                    {num}
                                  </MenuItem>
                                )
                              )}
                            </Select>
                          </FormControl>
                          <IconButton
                            size="small"
                            onClick={() =>
                              handleAddQty(item.id, item.product.id, item.qty)
                            }
                            sx={{ display: { xs: 'none', sm: 'flex' } }}
                          >
                            <AddIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ color: item.coupon ? 'success.main' : 'inherit' }}
                      >
                        {formatCurrency(item.final_total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={3} align="right">
                      <Typography fontWeight="bold">總金額</Typography>
                    </TableCell>
                    <TableCell align="right">
                      {formatCurrency(state.cart?.total || 0)}
                    </TableCell>
                  </TableRow>
                  {state.cart?.total !== state.cart?.final_total && (
                    <TableRow>
                      <TableCell colSpan={3} align="right">
                        <Typography fontWeight="bold" color="success.main">
                          折扣價
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        {formatCurrency(state.cart?.final_total || 0)}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  placeholder="請輸入優惠碼"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  onKeyPress={e => {
                    if (e.key === 'Enter') {
                      addCouponCode(couponCode)
                      setCouponCode('')
                    }
                  }}
                />
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={() => {
                    addCouponCode(couponCode)
                    setCouponCode('')
                  }}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  套用優惠碼
                </Button>
              </Box>
              {state.cart?.coupon && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    p: 1,
                    bgcolor: 'success.light',
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" color="success.dark">
                    已套用優惠券：{state.cart.coupon.code} (
                    {state.cart.coupon.percent}% 折扣)
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              textAlign: 'center',
              backgroundColor: '#ededed',
              borderRadius: '10px',
              py: 4,
              mb: 5,
            }}
          >
            <Typography sx={{ mb: 1 }}>
              購物車沒有東西哦！快去逛逛吧！
            </Typography>
            <Button component="a" href="/category" color="primary">
              進入商城
            </Button>
          </Box>
        )}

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
            購買資訊
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ maxWidth: '800px', mx: 'auto' }}
        >
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={form.user.email}
            onChange={e =>
              setForm({
                ...form,
                user: { ...form.user, email: e.target.value },
              })
            }
            error={!!errors.email}
            helperText={errors.email}
            required
            disabled={!state.cart?.carts || state.cart.carts.length === 0}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="收件人姓名"
            value={form.user.name}
            onChange={e =>
              setForm({ ...form, user: { ...form.user, name: e.target.value } })
            }
            error={!!errors.name}
            helperText={errors.name}
            required
            disabled={!state.cart?.carts || state.cart.carts.length === 0}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="收件人電話"
            type="tel"
            value={form.user.tel}
            onChange={e =>
              setForm({ ...form, user: { ...form.user, tel: e.target.value } })
            }
            error={!!errors.tel}
            helperText={errors.tel}
            required
            disabled={!state.cart?.carts || state.cart.carts.length === 0}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="收件人地址"
            value={form.user.address}
            onChange={e =>
              setForm({
                ...form,
                user: { ...form.user, address: e.target.value },
              })
            }
            error={!!errors.address}
            helperText={errors.address}
            required
            disabled={!state.cart?.carts || state.cart.carts.length === 0}
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="留言"
            multiline
            rows={4}
            value={form.message}
            onChange={e => setForm({ ...form, message: e.target.value })}
            disabled={!state.cart?.carts || state.cart.carts.length === 0}
            sx={{ mb: 2 }}
          />

          <Box sx={{ textAlign: 'right' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={!state.cart?.carts || state.cart.carts.length === 0}
            >
              送出訂單
            </Button>
          </Box>
        </Box>
      </Container>
    </>
  )
}

export default CustomerOrder
