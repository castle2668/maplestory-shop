import { Controller, Inject } from '@nestjs/common'
import { MessagePattern, Payload } from '@nestjs/microservices'

import { CreateOrderDto, UpdateOrderDto } from './dto/order.dto'
import { OrdersService } from './orders.service'

@Controller()
export class OrdersController {
  constructor(
    @Inject(OrdersService) private readonly ordersService: OrdersService
  ) {}

  @MessagePattern('orders.findAll')
  async findAll(
    @Payload() data?: { userId?: string; page?: number; pageSize?: number }
  ) {
    return this.ordersService.findAll(
      data?.userId,
      data?.page || 1,
      data?.pageSize || 10
    )
  }

  @MessagePattern('orders.findOne')
  async findOne(@Payload() id: string) {
    return this.ordersService.findOne(id)
  }

  @MessagePattern('orders.create')
  async create(@Payload() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto)
  }

  @MessagePattern('orders.update')
  async update(
    @Payload() data: { id: string; updateOrderDto: UpdateOrderDto }
  ) {
    return this.ordersService.update(data.id, data.updateOrderDto)
  }
}
