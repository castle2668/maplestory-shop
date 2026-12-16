'use client'

import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'

import CartItemsTable from '@/components/shared/CartItemsTable'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'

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
    void addCouponCode(couponCode)
    setCouponCode('')
  }

  const handleAddQty = (cid: string, pid: string, qty: number) => {
    void updateQty(cid, pid, Number(qty) + 1)
  }

  const handleMinusQty = (cid: string, pid: string, qty: number) => {
    void updateQty(cid, pid, Number(qty) - 1)
  }

  const handleSelectQty = (cid: string, pid: string, value: string) => {
    void updateQtyBySelect(cid, pid, Number(value))
  }

  const handleLogin = async () => {
    handleClose()
    await loginWithGoogle()
  }

  const renderDialogBody = () => {
    if (authLoading) {
      return (
        <div className="py-8 text-center text-muted-foreground">載入中...</div>
      )
    }
    if (!isAuthenticated) {
      return renderNotLoggedIn()
    }
    if (state.cart?.items && state.cart.items.length !== 0) {
      return (
        <CartItemsTable
          cart={state.cart}
          couponCode={couponCode}
          onCouponCodeChange={setCouponCode}
          onApplyCoupon={handleAddCoupon}
          onRemoveItem={removeCart}
          onAddQty={handleAddQty}
          onMinusQty={handleMinusQty}
          onSelectQty={handleSelectQty}
        />
      )
    }
    return (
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
    )
  }

  const renderDialogFooter = () => {
    if (!isAuthenticated) {
      return (
        <Button variant="ghost" onClick={handleClose}>
          {t('CART.CONTINUE_SHOPPING')}
        </Button>
      )
    }
    if (state.cart?.items && state.cart.items.length !== 0) {
      return (
        <>
          <Button variant="ghost" onClick={handleClose}>
            {t('CART.CONTINUE_SHOPPING')}
          </Button>
          <Button onClick={handleCheckout}>{t('CART.CHECKOUT')}</Button>
        </>
      )
    }
    return (
      <Button className="w-full" onClick={handleGoShopping}>
        {t('CART.GO_SHOPPING')}
      </Button>
    )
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

          {renderDialogBody()}

          <DialogFooter>{renderDialogFooter()}</DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Cart
