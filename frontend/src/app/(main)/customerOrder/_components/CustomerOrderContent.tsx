'use client'

import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import GoogleIcon from '@mui/icons-material/Google'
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
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'
import { apiCreateOrder } from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

const CustomerOrderContent = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const { isAuthenticated, loading: authLoading, loginWithGoogle } = useAuth()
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
    if (!form.user.email) {
      newErrors.email = t('VALIDATION.INVALID_EMAIL')
    }
    if (!form.user.name) {
      newErrors.name = t('VALIDATION.REQUIRED_NAME')
    }
    if (!form.user.tel || !/^\d+$/.test(form.user.tel)) {
      newErrors.tel = t('VALIDATION.INVALID_PHONE')
    }
    if (!form.user.address) {
      newErrors.address = t('VALIDATION.REQUIRED_ADDRESS')
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) {
      updateMessage(t('CHECKOUT.CHECK_FORM'), 'warning')
      return
    }
    try {
      updateLoading(true)
      const response = await apiCreateOrder({ data: form })
      if (response.data.success) {
        router.push(`/customerCheckout/${response.data.orderId}`)
      }
    } catch {
      updateMessage(t('CHECKOUT.ORDER_ERROR'), 'danger')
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

  // 未登入時顯示登入提示
  if (!authLoading && !isAuthenticated) {
    return (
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
            {t('CART.TITLE')}
          </Typography>
        </Box>

        <Paper
          sx={{
            textAlign: 'center',
            py: 6,
            px: 4,
            maxWidth: 500,
            mx: 'auto',
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            請先登入以使用購物車
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            登入後即可加入商品、管理購物車並完成結帳
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<GoogleIcon />}
            onClick={() => loginWithGoogle()}
            sx={{
              mb: 2,
              py: 1.5,
              px: 4,
              backgroundColor: '#4285F4',
              '&:hover': { backgroundColor: '#357ABD' },
            }}
          >
            使用 Google 帳號登入
          </Button>
          <Box>
            <Button component={Link} href="/category" color="primary">
              {t('CART.ENTER_SHOP')}
            </Button>
          </Box>
        </Paper>
      </Container>
    )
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
            {t('CART.TITLE')}
          </Typography>
        </Box>

        {state.cart?.carts && state.cart.carts.length !== 0 ? (
          <Box sx={{ mb: 4 }}>
            <Paper>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}></TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {t('CART.PRODUCT_NAME')}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {t('CART.QUANTITY')}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {t('CART.SUBTOTAL')}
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
                            {t('CART.COUPON_APPLIED')}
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
                                ),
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
                      <Typography fontWeight="bold">
                        {t('CART.TOTAL')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {formatCurrency(state.cart?.total || 0)}
                    </TableCell>
                  </TableRow>
                  {state.cart?.total !== state.cart?.final_total && (
                    <TableRow>
                      <TableCell colSpan={3} align="right">
                        <Typography fontWeight="bold" color="success.main">
                          {t('CART.DISCOUNT_PRICE')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        {formatCurrency(state.cart?.final_total || 0)}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Paper>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  fullWidth
                  placeholder={t('CART.COUPON_PLACEHOLDER')}
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  onKeyDown={e => {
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
                  {t('CART.APPLY_COUPON')}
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
                    {t('CART.COUPON_APPLIED')}: {state.cart.coupon.code} (
                    {state.cart.coupon.percent}% {t('CART.DISCOUNT')})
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
              mb: 4,
            }}
          >
            <Typography sx={{ mb: 1 }}>{t('CART.EMPTY')}</Typography>
            <Button component={Link} href="/category" color="primary">
              {t('CART.ENTER_SHOP')}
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
            {t('CHECKOUT.TITLE')}
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ maxWidth: '800px', mx: 'auto' }}
        >
          <TextField
            fullWidth
            label={t('CHECKOUT.EMAIL')}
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
            label={t('CHECKOUT.RECIPIENT_NAME')}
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
            label={t('CHECKOUT.RECIPIENT_PHONE')}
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
            label={t('CHECKOUT.RECIPIENT_ADDRESS')}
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
            label={t('CHECKOUT.MESSAGE')}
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
              {t('CHECKOUT.SUBMIT_ORDER')}
            </Button>
          </Box>
        </Box>
      </Container>
    </>
  )
}

export default CustomerOrderContent
