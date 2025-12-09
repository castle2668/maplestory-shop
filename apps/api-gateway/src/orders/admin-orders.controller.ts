import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { catchError, firstValueFrom, timeout } from 'rxjs'

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@ApiTags('admin-orders')
@Controller('admin/orders')
export class AdminOrdersController {
  private readonly logger = new Logger(AdminOrdersController.name)

  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '取得訂單列表（後台）',
    description: '取得所有訂單列表，支援分頁，需要認證',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '頁碼（從 1 開始）',
    example: 1,
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    type: Number,
    description: '每頁筆數',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: '成功取得訂單列表',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        orders: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '1234567890' },
              user: { type: 'object' },
              products: { type: 'array' },
              total: { type: 'number', example: 114000 },
              final_total: { type: 'number', example: 102600 },
              coupon: { type: 'object' },
              is_paid: { type: 'boolean', example: false },
              status: { type: 'string', example: 'pending' },
              createdAt: { type: 'string', example: '2024-01-01T00:00:00Z' },
            },
          },
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 10 },
            total: { type: 'number', example: 100 },
            totalPages: { type: 'number', example: 10 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: '未授權，請先登入',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '未授權，請先登入' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '取得訂單列表失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async getOrders(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string
  ) {
    try {
      const pageNum = parseInt(page || '1', 10)
      const pageSizeNum = parseInt(pageSize || '10', 10)

      const result = await firstValueFrom(
        this.shopService
          .send('orders.findAll', {
            page: pageNum,
            pageSize: pageSizeNum,
          })
          .pipe(
            timeout(5000),
            catchError(error => {
              this.logger.error('Shop Service 調用失敗:', error)
              throw new HttpException(
                {
                  success: false,
                  message: '無法連接到 Shop Service',
                  error: error.message || '服務連接失敗',
                },
                HttpStatus.INTERNAL_SERVER_ERROR
              )
            })
          )
      )

      if (!result.success) {
        throw new HttpException(
          {
            success: false,
            message: result.message || '取得訂單列表失敗',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      return {
        success: true,
        orders: result.orders,
        pagination: result.pagination,
      }
    } catch (error) {
      this.logger.error('getOrders 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得訂單列表失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }
}
