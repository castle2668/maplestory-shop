'use client'

import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import RemoveIcon from '@mui/icons-material/Remove'
import {
  Badge,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import { useGlobal } from '@/contexts/GlobalContext'
import { formatCurrency } from '@/utils/currency'

export default function Cart() {
  const router = useRouter()
  const { state, removeCart, addCouponCode, updateQty, updateQtyBySelect } =
    useGlobal()
  const [open, setOpen] = useState(false)
  const [couponCode, setCouponCode] = useState('')

  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)

  const handleCheckout = () => {
    handleClose()
    if (router.pathname !== '/customerOrder') {
      router.push('/customerOrder')
    }
  }

  const handleGoShopping = () => {
    handleClose()
    if (router.pathname !== '/category') {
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

  return (
    <>
      <Fab
        color="primary"
        aria-label="cart"
        onClick={handleOpen}
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 10,
          zIndex: 999,
          backgroundColor: 'transparent',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: 'transparent',
          },
        }}
      >
        {state.cart.carts.length > 0 && (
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
              width={60}
              height={60}
            />
          </Badge>
        )}
        {state.cart.carts.length === 0 && (
          <Image
            src="/images/GIFs/cart.gif"
            alt="cart"
            width={60}
            height={60}
          />
        )}
      </Fab>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>購物車</DialogTitle>
        <DialogContent>
          {state.cart.carts.length !== 0 ? (
            <Box>
              <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell></TableCell>
                      <TableCell>商品名稱</TableCell>
                      <TableCell>數量</TableCell>
                      <TableCell align="right">小計</TableCell>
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
                              已套用優惠券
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
                                  item.qty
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
                                  (_, i) => i + 1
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
                  <TableBody>
                    <TableRow>
                      <TableCell colSpan={3} align="right">
                        <Typography fontWeight="bold">總金額</Typography>
                      </TableCell>
                      <TableCell align="right">
                        {formatCurrency(state.cart.total)}
                      </TableCell>
                    </TableRow>
                    {state.cart.total !== state.cart.final_total && (
                      <TableRow>
                        <TableCell colSpan={3} align="right">
                          <Typography fontWeight="bold" color="success.main">
                            折扣價
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ color: 'success.main' }}>
                          {formatCurrency(state.cart.final_total)}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  placeholder="請輸入優惠碼"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                />
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleAddCoupon}
                >
                  套用優惠碼
                </Button>
              </Box>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Image
                src="/images/penguine.png"
                alt="empty cart"
                width={150}
                height={150}
                style={{ marginBottom: '1rem' }}
              />
              <Typography variant="h5" color="text.secondary">
                購物車空空的哦！
                <br />
                去看看心儀的商品吧
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          {state.cart.carts.length !== 0 ? (
            <>
              <Button onClick={handleClose}>再逛逛</Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleCheckout}
              >
                結帳去
              </Button>
            </>
          ) : (
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleGoShopping}
            >
              前往購物商城
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  )
}
