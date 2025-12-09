import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'

import { ProductsService } from '../products/products.service'
import { CreateOrderDto, UpdateOrderDto } from './dto/order.dto'
import { Order } from './entities/order.entity'

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @Inject(forwardRef(() => ProductsService))
    private readonly productsService: ProductsService
  ) {
    console.log('OrdersService 實例化中...')
    console.log('OrderRepository:', this.orderRepository ? '已注入' : '未注入')
    console.log('ProductsService:', this.productsService ? '已注入' : '未注入')
  }

  /**
   * 取得訂單列表
   */
  async findAll(userId?: string, page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize

    let queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .orderBy('order.createdAt', 'DESC')

    if (userId) {
      // 使用 JSONB 查詢，PostgreSQL 支援查詢 JSON 欄位
      queryBuilder = queryBuilder
        .where("order.user->>'email' = :email", { email: userId })
        .orWhere("order.user->>'name' = :name", { name: userId })
    }

    // 取得總數
    const total = await queryBuilder.getCount()

    // 取得分頁資料
    const orders = await queryBuilder.skip(skip).take(pageSize).getMany()

    // 為每個訂單的商品取得完整的產品資訊
    const ordersWithProductDetails = await Promise.all(
      orders.map(async order => {
        const productsWithDetails = await Promise.all(
          (order.products || []).map(
            async (item: {
              product_id: string
              qty: number
              final_total: number
            }) => {
              try {
                const productResult = await this.productsService.findOne(
                  item.product_id
                )
                const product = productResult.product

                return {
                  id: item.product_id,
                  product_id: item.product_id,
                  qty: item.qty,
                  final_total: item.final_total,
                  product: {
                    id: product.id,
                    title: product.title,
                    imageUrl: product.imageUrl || '',
                    price: parseInt(product.price, 10),
                    origin_price: product.origin_price || null,
                    category: product.category || '',
                    unit: product.unit || '個',
                  },
                }
              } catch (error) {
                console.warn(`產品 ${item.product_id} 不存在`, error)
                return {
                  id: item.product_id,
                  product_id: item.product_id,
                  qty: item.qty,
                  final_total: item.final_total,
                  product: null,
                }
              }
            }
          )
        )

        return {
          ...order,
          products: productsWithDetails,
        }
      })
    )

    return {
      success: true,
      orders: ordersWithProductDetails,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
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

    // 為每個訂單商品取得完整的產品資訊
    const productsWithDetails = await Promise.all(
      (order.products || []).map(
        async (item: {
          product_id: string
          qty: number
          final_total: number
        }) => {
          try {
            const productResult = await this.productsService.findOne(
              item.product_id
            )
            const product = productResult.product

            return {
              id: item.product_id,
              product_id: item.product_id,
              qty: item.qty,
              final_total: item.final_total,
              product: {
                id: product.id,
                title: product.title,
                imageUrl: product.imageUrl || '',
                price: parseInt(product.price, 10),
                origin_price: product.origin_price || null,
                category: product.category || '',
                unit: product.unit || '個',
              },
            }
          } catch (error) {
            console.warn(
              `產品 ${item.product_id} 不存在，已從訂單中移除`,
              error
            )
            // 如果產品不存在，仍然返回基本資訊
            return {
              id: item.product_id,
              product_id: item.product_id,
              qty: item.qty,
              final_total: item.final_total,
              product: null,
            }
          }
        }
      )
    )

    return {
      success: true,
      order: {
        ...order,
        products: productsWithDetails,
      },
    }
  }

  /**
   * 建立訂單
   */
  async create(createOrderDto: CreateOrderDto) {
    if (!this.orderRepository) {
      console.error('❌ OrderRepository 未注入到 OrdersService')
      throw new Error('OrderRepository 未正確注入')
    }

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
