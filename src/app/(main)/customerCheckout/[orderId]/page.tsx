import CustomerCheckoutPage from '@/views/CustomerCheckout'

export default function CustomerCheckout({
  params,
}: {
  params: { orderId: string }
}) {
  return <CustomerCheckoutPage orderId={params.orderId} />
}
