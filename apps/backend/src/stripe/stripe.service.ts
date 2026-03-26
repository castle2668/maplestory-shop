import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import Stripe from 'stripe'

@Injectable()
export class StripeService {
  private readonly stripe: Stripe

  constructor(private readonly configService: ConfigService) {
    this.stripe = new Stripe(
      this.configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
    )
  }

  async createCheckoutSession(params: {
    orderId: string
    orderName: string
    totalAmount: number // TWD 整數（DB 中的金額，會自動乘以 100 傳給 Stripe）
    customerEmail: string
    successUrl: string
    cancelUrl: string
  }): Promise<Stripe.Checkout.Session> {
    return this.stripe.checkout.sessions.create({
      mode: 'payment',
      currency: 'twd',
      customer_email: params.customerEmail,
      line_items: [
        {
          price_data: {
            currency: 'twd',
            product_data: { name: params.orderName },
            unit_amount: params.totalAmount * 100, // TWD 非 zero-decimal，需乘 100
          },
          quantity: 1,
        },
      ],
      metadata: { orderId: params.orderId },
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
    })
  }

  constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
    const webhookSecret = this.configService.getOrThrow<string>(
      'STRIPE_WEBHOOK_SECRET',
    )
    return this.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret,
    )
  }

  async retrieveSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return this.stripe.checkout.sessions.retrieve(sessionId)
  }
}
