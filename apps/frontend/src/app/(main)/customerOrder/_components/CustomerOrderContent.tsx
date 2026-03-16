'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Minus, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/AuthContext'
import { useGlobal } from '@/contexts/GlobalContext'
import { apiCreateOrder } from '@/lib/apiClient'
import { formatCurrency } from '@/utils/currency'

const orderFormSchema = z.object({
  email: z.string().min(1, '請輸入信箱').email('請輸入有效的信箱'),
  name: z.string().min(1, '請輸入收件人姓名'),
  tel: z.string().min(1, '請輸入聯絡電話').regex(/^\d+$/, '電話號碼格式不正確'),
  address: z.string().min(1, '請輸入收件地址'),
  message: z.string(),
})

type OrderFormValues = z.infer<typeof orderFormSchema>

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

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      email: '',
      name: '',
      tel: '',
      address: '',
      message: '',
    },
  })

  const onSubmit = async (values: OrderFormValues) => {
    try {
      updateLoading(true)
      const response = await apiCreateOrder({
        data: {
          user: {
            name: values.name,
            email: values.email,
            tel: values.tel,
            address: values.address,
          },
          message: values.message,
        },
      })
      if (response.data.success) {
        router.push(`/customerCheckout/${response.data.orderId}`)
      }
    } catch {
      updateMessage(t('CHECKOUT.ORDER_ERROR'), 'danger')
    } finally {
      updateLoading(false)
    }
  }

  const onInvalid = () => {
    updateMessage(t('CHECKOUT.CHECK_FORM'), 'warning')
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

  const isCartEmpty = !state.cart?.items || state.cart.items.length === 0

  // 未登入時顯示登入提示
  if (!authLoading && !isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="mb-8 text-center">
          <h3 className="mb-4 inline-block border-b-[3px] border-primary pb-2 text-4xl font-semibold">
            {t('CART.TITLE')}
          </h3>
        </div>

        <div className="mx-auto max-w-lg rounded-lg border bg-background px-8 py-10 text-center shadow">
          <h6 className="mb-2 text-lg font-semibold">請先登入以使用購物車</h6>
          <p className="mb-8 text-muted-foreground">
            登入後即可加入商品、管理購物車並完成結帳
          </p>
          <Button
            size="lg"
            onClick={() => loginWithGoogle()}
            className="mb-4 bg-[#4285F4] px-8 hover:bg-[#357ABD]"
          >
            <GoogleIcon />
            使用 Google 帳號登入
          </Button>
          <div>
            <Button variant="link" asChild>
              <Link href="/category">{t('CART.ENTER_SHOP')}</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 text-center">
        <h3 className="mb-4 inline-block border-b-[3px] border-primary pb-2 text-4xl font-semibold">
          {t('CART.TITLE')}
        </h3>
      </div>

      {state.cart?.items && state.cart.items.length !== 0 ? (
        <div className="mb-8">
          <div className="rounded-md border">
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
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: 10 }, (_, i) => i + 1).map(
                              num => (
                                <SelectItem key={num} value={String(num)}>
                                  {num}
                                </SelectItem>
                              ),
                            )}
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
                    {formatCurrency(state.cart.total || 0)}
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
                      {formatCurrency(state.cart.finalTotal || 0)}
                    </TableCell>
                  </TableRow>
                )}
              </TableFooter>
            </Table>
          </div>
          <div className="mt-4">
            <div className="mb-2 flex gap-2">
              <Input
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
                variant="outline"
                onClick={() => {
                  addCouponCode(couponCode)
                  setCouponCode('')
                }}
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
        <div className="mb-8 rounded-[10px] bg-[#ededed] py-8 text-center">
          <p className="mb-2">{t('CART.EMPTY')}</p>
          <Button variant="link" asChild>
            <Link href="/category">{t('CART.ENTER_SHOP')}</Link>
          </Button>
        </div>
      )}

      <div className="mb-8 text-center">
        <h3 className="mb-4 inline-block border-b-[3px] border-primary pb-2 text-4xl font-semibold">
          {t('CHECKOUT.TITLE')}
        </h3>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          className="mx-auto max-w-3xl"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="mb-4">
                <FormControl>
                  <Input
                    type="email"
                    placeholder={t('CHECKOUT.EMAIL')}
                    disabled={isCartEmpty}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="mb-4">
                <FormControl>
                  <Input
                    placeholder={t('CHECKOUT.RECIPIENT_NAME')}
                    disabled={isCartEmpty}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tel"
            render={({ field }) => (
              <FormItem className="mb-4">
                <FormControl>
                  <Input
                    type="tel"
                    placeholder={t('CHECKOUT.RECIPIENT_PHONE')}
                    disabled={isCartEmpty}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="mb-4">
                <FormControl>
                  <Input
                    placeholder={t('CHECKOUT.RECIPIENT_ADDRESS')}
                    disabled={isCartEmpty}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="mb-4">
                <FormControl>
                  <Textarea
                    placeholder={t('CHECKOUT.MESSAGE')}
                    disabled={isCartEmpty}
                    rows={4}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="text-right">
            <Button type="submit" size="lg" disabled={isCartEmpty}>
              {t('CHECKOUT.SUBMIT_ORDER')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}

export default CustomerOrderContent
