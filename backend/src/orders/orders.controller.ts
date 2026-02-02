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
  constructor(private ordersService: OrdersService) {}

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

  // GET /orders/:id - 取得單一訂單詳情
  @Get(':id')
  findOne(@Request() req: AuthRequest, @Param('id') id: string) {
    const isAdmin = req.user.role === 'ADMIN'
    return this.ordersService.findOne(req.user.id, id, isAdmin)
  }

  // GET /orders/admin/all - 取得所有訂單（Admin）
  @UseGuards(AdminGuard)
  @Get('admin/all')
  findAll() {
    return this.ordersService.findAll()
  }

  // PUT /orders/:id/paid - 標記訂單已付款（Admin）
  @UseGuards(AdminGuard)
  @Put(':id/paid')
  markAsPaid(@Param('id') id: string) {
    return this.ordersService.markAsPaid(id)
  }
}
