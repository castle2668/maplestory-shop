'use client'

import { Minus, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'
import { formatCurrency } from '@/utils/currency'

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
)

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
    updateQty(cid, pid, Number(qty) + 1)
  }

  const handleMinusQty = (cid: string, pid: string, qty: number) => {
    updateQty(cid, pid, Number(qty) - 1)
  }

  const handleSelectQty = (cid: string, pid: string, value: string) => {
    updateQtyBySelect(cid, pid, Number(value))
  }

  const handleLogin = async () => {
    handleClose()
    await loginWithGoogle()
  }

  // 未登入時的購物車內容
  const renderNotLoggedIn = () => (
    <div className="py-8 text-center">
      <Image
        src="/images/penguine.png"
        alt="login required"
        width={150}
        height={150}
        className="mb-4 inline-block"
      />
      <h6 className="mb-1 text-lg font-semibold">請先登入以使用購物車</h6>
      <p className="mb-6 text-sm text-muted-foreground">
        登入後即可加入商品、管理購物車並完成結帳
      </p>
      <Button
        size="lg"
        onClick={handleLogin}
        className="bg-[#4285F4] px-8 hover:bg-[#357ABD]"
      >
        <GoogleIcon />
        使用 Google 帳號登入
      </Button>
    </div>
  )

  return (
    <>
      <button
        aria-label="cart"
        onClick={handleOpen}
        className="fixed bottom-6 right-11 z-[999] cursor-pointer border-none bg-transparent p-0 shadow-none"
      >
        {isMounted &&
        isAuthenticated &&
        state.cart?.items &&
        state.cart.items.length > 0 ? (
          <span className="relative inline-block">
            <Image
              src="/images/GIFs/cart.gif"
              alt="cart"
              width={88}
              height={88}
              style={{ objectFit: 'contain' }}
              loading="eager"
              unoptimized
            />
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
              {state.cart.items.length}
            </span>
          </span>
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
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('CART.DIALOG_TITLE')}</DialogTitle>
          </DialogHeader>

          {/* 載入中 */}
          {authLoading ? (
            <div className="py-8 text-center text-muted-foreground">
              載入中...
            </div>
          ) : !isAuthenticated ? (
            /* 未登入 */
            renderNotLoggedIn()
          ) : state.cart?.items && state.cart.items.length !== 0 ? (
            /* 已登入且有商品 */
            <div>
              <div className="mb-4 rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="whitespace-nowrap"></TableHead>
                      <TableHead className="whitespace-nowrap">
                        {t('CART.PRODUCT_NAME')}
                      </TableHead>
                      <TableHead className="whitespace-nowrap">
                        {t('CART.QUANTITY')}
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-right">
                        {t('CART.SUBTOTAL')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {state.cart.items.map(item => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary"
                            onClick={() => removeCart(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                        <TableCell>{item.product.title}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="hidden h-8 w-8 sm:flex"
                              onClick={() =>
                                handleMinusQty(
                                  item.id,
                                  item.product.id,
                                  item.quantity,
                                )
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <Select
                              value={String(item.quantity)}
                              onValueChange={value =>
                                handleSelectQty(item.id, item.product.id, value)
                              }
                            >
                              <SelectTrigger className="w-20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from(
                                  { length: 10 },
                                  (_, i) => i + 1,
                                ).map(num => (
                                  <SelectItem key={num} value={String(num)}>
                                    {num}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="hidden h-8 w-8 sm:flex"
                              onClick={() =>
                                handleAddQty(
                                  item.id,
                                  item.product.id,
                                  item.quantity,
                                )
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.finalTotal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={3} className="text-right font-bold">
                        {t('CART.TOTAL')}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(state.cart.total)}
                      </TableCell>
                    </TableRow>
                    {state.cart.total !== state.cart.finalTotal && (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          className="text-right font-bold text-green-600"
                        >
                          {t('CART.DISCOUNT_PRICE')}
                        </TableCell>
                        <TableCell className="text-right text-green-600">
                          {formatCurrency(state.cart.finalTotal)}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableFooter>
                </Table>
              </div>
              <div>
                <div className="mb-2 flex gap-2">
                  <Input
                    placeholder={t('CART.COUPON_PLACEHOLDER')}
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddCoupon()
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={handleAddCoupon}
                    className="whitespace-nowrap"
                  >
                    {t('CART.APPLY_COUPON')}
                  </Button>
                </div>
                {state.cart?.coupon && (
                  <div className="flex items-center gap-2 rounded-md bg-green-100 p-2">
                    <p className="text-sm text-green-800">
                      {t('CART.COUPON_APPLIED')}: {state.cart.coupon.code} (
                      {state.cart.coupon.percent}% {t('CART.DISCOUNT')})
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* 已登入但購物車空的 */
            <div className="py-8 text-center">
              <Image
                src="/images/penguine.png"
                alt="empty cart"
                width={150}
                height={150}
                className="mb-4 inline-block"
              />
              <h5 className="text-xl text-muted-foreground">
                {t('CART.EMPTY_DIALOG')}
                <br />
                {t('CART.EMPTY_DIALOG_SUBTITLE')}
              </h5>
            </div>
          )}

          <DialogFooter>
            {!isAuthenticated ? (
              <Button variant="ghost" onClick={handleClose}>
                {t('CART.CONTINUE_SHOPPING')}
              </Button>
            ) : state.cart?.items && state.cart.items.length !== 0 ? (
              <>
                <Button variant="ghost" onClick={handleClose}>
                  {t('CART.CONTINUE_SHOPPING')}
                </Button>
                <Button onClick={handleCheckout}>{t('CART.CHECKOUT')}</Button>
              </>
            ) : (
              <Button className="w-full" onClick={handleGoShopping}>
                {t('CART.GO_SHOPPING')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Cart
