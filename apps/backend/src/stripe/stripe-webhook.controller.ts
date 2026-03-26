import {
  Controller,
  Post,
  Req,
  Headers,
  HttpCode,
  Logger,
  BadRequestException,
} from '@nestjs/common'
import { SkipThrottle } from '@nestjs/throttler'
import type { Request } from 'express'
import type Stripe from 'stripe'
import { StripeService } from './stripe.service'
import { OrdersService } from '../orders/orders.service'

@Controller('stripe')
@SkipThrottle()
export class StripeWebhookController {
  private readonly logger = new Logger(StripeWebhookController.name)

  constructor(
    private readonly stripeService: StripeService,
    private readonly ordersService: OrdersService,
  ) {}

  @Post('webhook')
  @HttpCode(200)
  async handleWebhook(
    @Req() req: Request & { rawBody: Buffer },
    @Headers('stripe-signature') signature: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header')
    }

    let event: Stripe.Event
    try {
      event = this.stripeService.constructWebhookEvent(req.rawBody, signature)
    } catch (err) {
      this.logger.warn(
        `Webhook signature verification failed: ${(err as Error).message}`,
      )
      throw new BadRequestException('Invalid webhook signature')
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const orderId = session.metadata?.orderId

      if (!orderId) {
        this.logger.warn('Webhook received session without orderId in metadata')
        return { received: true }
      }

      try {
        await this.ordersService.markAsPaidByStripe(orderId, session.id)
        this.logger.log(`Order ${orderId} marked as paid via Stripe webhook`)
      } catch (err) {
        this.logger.error(
          `Failed to process webhook for order ${orderId}: ${(err as Error).message}`,
        )
      }
    }

    return { received: true }
  }
}
