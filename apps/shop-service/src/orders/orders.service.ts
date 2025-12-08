import { Injectable, NotFoundException } from '@nestjs/common'

import { CreateOrderDto, UpdateOrderDto } from './dto/order.dto'

@Injectable()
export class OrdersService {
  // 暫時使用記憶體中的訂單資料，之後可以改為資料庫
  private orders: any[] = []

  /**
   * 取得訂單列表
   */
  async findAll(userId?: string) {
    let filteredOrders = this.orders
    if (userId) {
      filteredOrders = this.orders.filter(o => o.user === userId)
    }
    return {
      success: true,
      orders: filteredOrders,
    }
  }

  /**
   * 取得單一訂單
   */
  async findOne(id: string) {
    const order = this.orders.find(o => o.id === id)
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
    const newOrder = {
      id: Date.now().toString(),
      ...createOrderDto,
      is_paid: false,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    this.orders.push(newOrder)
    return {
      success: true,
      message: '訂單建立成功',
      orderId: newOrder.id,
    }
  }

  /**
   * 更新訂單
   */
  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const index = this.orders.findIndex(o => o.id === id)
    if (index === -1) {
      throw new NotFoundException('訂單不存在')
    }

    this.orders[index] = {
      ...this.orders[index],
      ...updateOrderDto,
      updatedAt: new Date().toISOString(),
    }

    return {
      success: true,
      message: '訂單更新成功',
      order: this.orders[index],
    }
  }
}
