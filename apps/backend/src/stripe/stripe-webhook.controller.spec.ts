import { Test, TestingModule } from '@nestjs/testing'
import { BadRequestException, Logger } from '@nestjs/common'
import type { Request } from 'express'
import { StripeWebhookController } from './stripe-webhook.controller'
import { StripeService } from './stripe.service'
import { OrdersService } from '../orders/orders.service'

describe('StripeWebhookController', () => {
  let controller: StripeWebhookController
  let stripe: Record<string, any>
  let orders: Record<string, any>

  const makeReq = () =>
    ({ rawBody: Buffer.from('raw-payload') }) as Request & {
      rawBody: Buffer
    }

  beforeEach(async () => {
    // 靜音 controller 內部的 Logger，避免測試輸出雜訊
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined)
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined)
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)

    stripe = { constructWebhookEvent: jest.fn() }
    orders = { markAsPaidByStripe: jest.fn() }

    const module: TestingModule = await Test.createTestingModule({
      controllers: [StripeWebhookController],
      providers: [
        { provide: StripeService, useValue: stripe },
        { provide: OrdersService, useValue: orders },
      ],
    }).compile()

    controller = module.get(StripeWebhookController)
  })

  afterEach(() => jest.restoreAllMocks())

  it('should reject when the stripe-signature header is missing', async () => {
    await expect(
      controller.handleWebhook(makeReq(), undefined as unknown as string),
    ).rejects.toThrow(BadRequestException)
    expect(stripe.constructWebhookEvent).not.toHaveBeenCalled()
  })

  it('should reject when signature verification fails', async () => {
    stripe.constructWebhookEvent.mockImplementation(() => {
      throw new Error('bad signature')
    })

    await expect(
      controller.handleWebhook(makeReq(), 'sig_invalid'),
    ).rejects.toThrow(BadRequestException)
    expect(orders.markAsPaidByStripe).not.toHaveBeenCalled()
  })

  it('should mark the order as paid on checkout.session.completed', async () => {
    stripe.constructWebhookEvent.mockReturnValue({
      type: 'checkout.session.completed',
      data: { object: { id: 'sess_abc', metadata: { orderId: 'order-1' } } },
    })
    orders.markAsPaidByStripe.mockResolvedValue({})

    const result = await controller.handleWebhook(makeReq(), 'sig_ok')

    expect(orders.markAsPaidByStripe).toHaveBeenCalledWith(
      'order-1',
      'sess_abc',
    )
    expect(result).toEqual({ received: true })
  })

  it('should ignore a completed session without orderId in metadata', async () => {
    stripe.constructWebhookEvent.mockReturnValue({
      type: 'checkout.session.completed',
      data: { object: { id: 'sess_no_meta', metadata: {} } },
    })

    const result = await controller.handleWebhook(makeReq(), 'sig_ok')

    expect(orders.markAsPaidByStripe).not.toHaveBeenCalled()
    expect(result).toEqual({ received: true })
  })

  it('should ignore unrelated event types', async () => {
    stripe.constructWebhookEvent.mockReturnValue({
      type: 'payment_intent.created',
      data: { object: {} },
    })

    const result = await controller.handleWebhook(makeReq(), 'sig_ok')

    expect(orders.markAsPaidByStripe).not.toHaveBeenCalled()
    expect(result).toEqual({ received: true })
  })

  it('should still return received:true when marking the order fails', async () => {
    stripe.constructWebhookEvent.mockReturnValue({
      type: 'checkout.session.completed',
      data: { object: { id: 'sess_err', metadata: { orderId: 'order-1' } } },
    })
    orders.markAsPaidByStripe.mockRejectedValue(new Error('db down'))

    const result = await controller.handleWebhook(makeReq(), 'sig_ok')

    expect(result).toEqual({ received: true })
  })
})
