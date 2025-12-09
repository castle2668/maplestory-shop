import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { CreateOrderDto, UpdateOrderDto } from './dto/order.dto'
import { Order } from './entities/order.entity'

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>
  ) {}

  /**
   * 取得訂單列表
   */
  async findAll(userId?: string) {
    let orders: Order[]
    if (userId) {
      // 使用 JSONB 查詢，PostgreSQL 支援查詢 JSON 欄位
      orders = await this.orderRepository
        .createQueryBuilder('order')
        .where("order.user->>'email' = :email", { email: userId })
        .orWhere("order.user->>'name' = :name", { name: userId })
        .orderBy('order.createdAt', 'DESC')
        .getMany()
    } else {
      orders = await this.orderRepository.find({
        order: { createdAt: 'DESC' },
      })
    }
    return {
      success: true,
      orders,
    }
  }

  /**
   * 取得單一訂單
   */
  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
    })
    if (!order) {
      throw new NotFoundException('訂單不存在')
    }
    return {
      success: true,
      order,
    }
  }

  /**
   * 建立訂單
   */
  async create(createOrderDto: CreateOrderDto) {
    const newOrder = this.orderRepository.create({
      user: createOrderDto.user,
      message: createOrderDto.message,
      products: createOrderDto.products,
      total: createOrderDto.total,
      final_total: createOrderDto.final_total,
      coupon: createOrderDto.coupon || null,
      is_paid: false,
      status: 'pending',
    })
    const savedOrder = await this.orderRepository.save(newOrder)
    return {
      success: true,
      message: '訂單建立成功',
      orderId: savedOrder.id,
    }
  }

  /**
   * 更新訂單
   */
  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const order = await this.orderRepository.findOne({
      where: { id },
    })
    if (!order) {
      throw new NotFoundException('訂單不存在')
    }

    Object.assign(order, updateOrderDto)
    const updatedOrder = await this.orderRepository.save(order)

    return {
      success: true,
      message: '訂單更新成功',
      order: updatedOrder,
    }
  }
}
