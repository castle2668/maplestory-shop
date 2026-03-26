import { Module } from '@nestjs/common'
import { OrdersController } from './orders.controller'
import { OrdersService } from './orders.service'
import { StripeModule } from '../stripe/stripe.module'
import { StripeWebhookController } from '../stripe/stripe-webhook.controller'

@Module({
  imports: [StripeModule],
  controllers: [OrdersController, StripeWebhookController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
