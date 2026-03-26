import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common'
import { OrdersService } from './orders.service'
import { CreateOrderDto } from './dto/create-order.dto'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { AdminGuard } from '../auth/guards/admin.guard'

interface AuthRequest {
  user: { id: string; email: string; role: string }
}

@Controller('orders')
@UseGuards(JwtAuthGuard) // 所有訂單操作都需要登入
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // POST /orders - 建立訂單（從購物車結帳）
  @Post()
  create(@Request() req: AuthRequest, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(req.user.id, dto)
  }

  // GET /orders - 取得用戶訂單列表
  @Get()
  findByUser(@Request() req: AuthRequest) {
    return this.ordersService.findByUser(req.user.id)
  }

  // GET /orders/admin - 取得所有訂單（Admin）
  // 必須放在 :id 之前，避免 NestJS 將 "admin" 匹配為 :id 參數
  @UseGuards(AdminGuard)
  @Get('admin')
  findAll() {
    return this.ordersService.findAll()
  }

  // GET /orders/:id - 取得單一訂單詳情
  @Get(':id')
  findOne(@Request() req: AuthRequest, @Param('id') id: string) {
    const isAdmin = req.user.role === 'ADMIN'
    return this.ordersService.findOne(req.user.id, id, isAdmin)
  }

  // PUT /orders/:id/paid - 標記訂單已付款（Admin）
  @UseGuards(AdminGuard)
  @Put(':id/paid')
  markAsPaid(@Param('id') id: string) {
    return this.ordersService.markAsPaid(id)
  }

  // PUT /orders/:id/cancel - 取消訂單（Admin 或 訂單擁有者）
  @Put(':id/cancel')
  cancel(@Request() req: AuthRequest, @Param('id') id: string) {
    const isAdmin = req.user.role === 'ADMIN'
    return this.ordersService.cancel(id, req.user.id, isAdmin)
  }

  // POST /orders/:id/checkout - 建立 Stripe Checkout Session
  @Post(':id/checkout')
  createCheckoutSession(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.ordersService.createCheckoutSession(req.user.id, id)
  }

  // POST /orders/:id/verify-payment - 驗證 Stripe 付款狀態
  @Post(':id/verify-payment')
  verifyPayment(@Request() req: AuthRequest, @Param('id') id: string) {
    return this.ordersService.verifyPayment(req.user.id, id)
  }
}
