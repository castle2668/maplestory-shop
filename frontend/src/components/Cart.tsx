'use client'

import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import GoogleIcon from '@mui/icons-material/Google'
import RemoveIcon from '@mui/icons-material/Remove'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Fab from '@mui/material/Fab'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableFooter from '@mui/material/TableFooter'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'
import { formatCurrency } from '@/utils/currency'

const Cart = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, loading: authLoading, loginWithGoogle } = useAuth()
  const { state, removeCart, addCouponCode, updateQty, updateQtyBySelect } =
    useGlobal()
  const [open, setOpen] = useState(false)
  const [couponCode, setCouponCode] = useState('')

  // 防止 hydration 錯誤：只在客戶端才顯示購物車數量
  // 使用 useSyncExternalStore 確保服務端和客戶端初始渲染一致
  const isMounted = useSyncExternalStore(
    () => () => {}, // subscribe (no-op)
    () => true, // getSnapshot (client)
    () => false, // getServerSnapshot (server)
  )

  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  const handleCheckout = () => {
    handleClose()
    if (pathname !== '/customerOrder') {
      router.push('/customerOrder')
    }
  }

  const handleGoShopping = () => {
    handleClose()
    if (pathname !== '/category') {
      router.push('/category')
    }
  }

  const handleAddCoupon = () => {
    addCouponCode(couponCode)
    setCouponCode('')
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

  const handleLogin = async () => {
    handleClose()
    await loginWithGoogle()
  }

  // 未登入時的購物車內容
  const renderNotLoggedIn = () => (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Image
        src="/images/penguine.png"
        alt="login required"
        width={150}
        height={150}
        style={{ marginBottom: '1rem' }}
      />
      <Typography variant="h6" sx={{ mb: 1 }}>
        請先登入以使用購物車
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        登入後即可加入商品、管理購物車並完成結帳
      </Typography>
      <Button
        variant="contained"
        size="large"
        startIcon={<GoogleIcon />}
        onClick={handleLogin}
        sx={{
          py: 1.5,
          px: 4,
          backgroundColor: '#4285F4',
          '&:hover': { backgroundColor: '#357ABD' },
        }}
      >
        使用 Google 帳號登入
      </Button>
    </Box>
  )

  return (
    <>
      <Fab
        color="primary"
        aria-label="cart"
        onClick={handleOpen}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 44,
          zIndex: 999,
          backgroundColor: 'transparent',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: 'transparent',
          },
        }}
      >
        {isMounted &&
        isAuthenticated &&
        state.cart?.carts &&
        state.cart.carts.length > 0 ? (
          <Badge
            badgeContent={state.cart.carts.length}
            color="error"
            sx={{
              '& .MuiBadge-badge': {
                backgroundColor: '#c1170c',
              },
            }}
          >
            <Image
              src="/images/GIFs/cart.gif"
              alt="cart"
              width={88}
              height={88}
              style={{ objectFit: 'contain' }}
              loading="eager"
            />
          </Badge>
        ) : (
          <Image
            src="/images/GIFs/cart.gif"
            alt="cart"
            width={88}
            height={88}
            style={{ objectFit: 'contain' }}
            loading="eager"
          />
        )}
      </Fab>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{t('CART.DIALOG_TITLE')}</DialogTitle>
        <DialogContent>
          {/* 載入中 */}
          {authLoading ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">載入中...</Typography>
            </Box>
          ) : !isAuthenticated ? (
            /* 未登入 */
            renderNotLoggedIn()
          ) : state.cart?.carts && state.cart.carts.length !== 0 ? (
            /* 已登入且有商品 */
            <Box>
              <TableContainer component={Paper} sx={{ mb: 2 }}>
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
                    {state.cart.carts.map(item => (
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
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleMinusQty(
                                  item.id,
                                  item.product.id,
                                  item.qty,
                                )
                              }
                              sx={{ display: { xs: 'none', sm: 'flex' } }}
                            >
                              <RemoveIcon />
                            </IconButton>
                            <FormControl size="small" sx={{ minWidth: 80 }}>
                              <Select
                                value={item.qty}
                                onChange={e =>
                                  handleSelectQty(item.id, item.product.id, e)
                                }
                              >
                                {Array.from(
                                  { length: 10 },
                                  (_, i) => i + 1,
                                ).map(num => (
                                  <MenuItem key={num} value={num}>
                                    {num}
                                  </MenuItem>
                                ))}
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
                          sx={{
                            color: item.coupon ? 'success.main' : 'inherit',
                          }}
                        >
                          {formatCurrency(item.final_total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={3} align="right">
                        <Typography
                          variant="body2"
                          color="text.primary"
                          fontWeight="bold"
                        >
                          {t('CART.TOTAL')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="text.primary">
                          {formatCurrency(state.cart.total)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                    {state.cart.total !== state.cart.final_total && (
                      <TableRow>
                        <TableCell colSpan={3} align="right">
                          <Typography
                            variant="body2"
                            color="success.main"
                            fontWeight="bold"
                          >
                            {t('CART.DISCOUNT_PRICE')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="success.main">
                            {formatCurrency(state.cart.final_total)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableFooter>
                </Table>
              </TableContainer>
              <Box>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <TextField
                    fullWidth
                    placeholder={t('CART.COUPON_PLACEHOLDER')}
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        handleAddCoupon()
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleAddCoupon}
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
            /* 已登入但購物車空的 */
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Image
                src="/images/penguine.png"
                alt="empty cart"
                width={150}
                height={150}
                style={{ marginBottom: '1rem' }}
              />
              <Typography variant="h5" color="text.secondary">
                {t('CART.EMPTY_DIALOG')}
                <br />
                {t('CART.EMPTY_DIALOG_SUBTITLE')}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {!isAuthenticated ? (
            <Button onClick={handleClose}>{t('CART.CONTINUE_SHOPPING')}</Button>
          ) : state.cart?.carts && state.cart.carts.length !== 0 ? (
            <>
              <Button onClick={handleClose}>
                {t('CART.CONTINUE_SHOPPING')}
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleCheckout}
              >
                {t('CART.CHECKOUT')}
              </Button>
            </>
          ) : (
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleGoShopping}
            >
              {t('CART.GO_SHOPPING')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  )
}

export default Cart
