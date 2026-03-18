import type { ICart } from '@maplestory-shop/shared-types'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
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
import { formatCurrency } from '@/utils/currency'

interface CartItemsTableProps {
  cart: ICart
  couponCode: string
  onCouponCodeChange: (_code: string) => void
  onApplyCoupon: () => void
  onRemoveItem: (_id: string) => void
  onAddQty: (_cid: string, _pid: string, _qty: number) => void
  onMinusQty: (_cid: string, _pid: string, _qty: number) => void
  onSelectQty: (_cid: string, _pid: string, _value: string) => void
}

const CartItemsTable = ({
  cart,
  couponCode,
  onCouponCodeChange,
  onApplyCoupon,
  onRemoveItem,
  onAddQty,
  onMinusQty,
  onSelectQty,
}: CartItemsTableProps) => {
  const { t } = useTranslation()

  return (
    <div>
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
            {cart.items.map(item => (
              <TableRow key={item.id}>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-primary"
                    onClick={() => onRemoveItem(item.id)}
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
                        onMinusQty(item.id, item.product.id, item.quantity)
                      }
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Select
                      value={String(item.quantity)}
                      onValueChange={value =>
                        onSelectQty(item.id, item.product.id, value)
                      }
                    >
                      <SelectTrigger className="w-20">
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
                        onAddQty(item.id, item.product.id, item.quantity)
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
                {formatCurrency(cart.total)}
              </TableCell>
            </TableRow>
            {cart.total !== cart.finalTotal && (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="text-right font-bold text-green-600"
                >
                  {t('CART.DISCOUNT_PRICE')}
                </TableCell>
                <TableCell className="text-right text-green-600">
                  {formatCurrency(cart.finalTotal)}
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
            onChange={e => onCouponCodeChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') onApplyCoupon()
            }}
          />
          <Button
            variant="outline"
            onClick={onApplyCoupon}
            className="whitespace-nowrap"
          >
            {t('CART.APPLY_COUPON')}
          </Button>
        </div>
        {cart.coupon && (
          <div className="flex items-center gap-2 rounded-md bg-green-100 p-2">
            <p className="text-sm text-green-800">
              {t('CART.COUPON_APPLIED')}: {cart.coupon.code} (
              {cart.coupon.percent}% {t('CART.DISCOUNT')})
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartItemsTable
