import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  Param,
  Post,
  Put,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'
import { catchError, firstValueFrom, of, timeout } from 'rxjs'

import { CreateOrderRequestDto } from './dto/create-order.dto'

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name)

  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Post()
  @ApiOperation({
    summary: '建立訂單',
    description: '建立新訂單，會自動清空購物車',
  })
  @ApiResponse({
    status: 201,
    description: '成功建立訂單',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '訂單建立成功' },
        orderId: { type: 'string', example: '1234567890' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '請求參數錯誤',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '購物車為空' },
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
        message: { type: 'string', example: '建立訂單失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async createOrder(@Body() createOrderRequestDto: CreateOrderRequestDto) {
    try {
      const userId = 'guest'
      const orderData = createOrderRequestDto.data

      // 先取得購物車內容
      const cartResult = await firstValueFrom(
        this.shopService.send('cart.get', userId).pipe(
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

      if (!cartResult.success || !cartResult.data) {
        throw new HttpException(
          {
            success: false,
            message: '無法取得購物車內容',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      const cart = cartResult.data

      // 檢查購物車是否為空
      if (!cart.carts || cart.carts.length === 0) {
        throw new HttpException(
          {
            success: false,
            message: '購物車為空',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      // 準備訂單資料
      const createOrderDto = {
        user: orderData.user,
        message: orderData.message || '',
        products: cart.carts.map(
          (item: { product_id: string; qty: number; final_total: number }) => ({
            product_id: item.product_id,
            qty: item.qty,
            final_total: item.final_total,
          })
        ),
        total: cart.total,
        final_total: cart.final_total,
        coupon: cart.coupon || null,
      }

      // 建立訂單
      const orderResult = await firstValueFrom(
        this.shopService.send('orders.create', createOrderDto).pipe(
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

      if (!orderResult.success) {
        throw new HttpException(
          {
            success: false,
            message: orderResult.message || '建立訂單失敗',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      // 清空購物車
      try {
        const clearResult = await firstValueFrom(
          this.shopService.send('cart.clear', userId).pipe(
            timeout(5000),
            catchError(error => {
              this.logger.error('清空購物車失敗:', error)
              throw error
            })
          )
        )
        if (!clearResult.success) {
          this.logger.warn('清空購物車失敗:', clearResult.message)
        } else {
          this.logger.log('購物車已清空')
        }
      } catch (error) {
        this.logger.error('清空購物車時發生錯誤:', error)
        // 即使清空購物車失敗，訂單已經建立，繼續執行
      }

      return orderResult
    } catch (error) {
      this.logger.error('createOrder 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '建立訂單失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: '取得訂單詳情',
    description: '根據訂單 ID 取得訂單詳細資訊',
  })
  @ApiParam({
    name: 'id',
    description: '訂單 ID',
    example: '1234567890',
  })
  @ApiResponse({
    status: 200,
    description: '成功取得訂單詳情',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        order: {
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
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '訂單不存在',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '訂單不存在' },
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
        message: { type: 'string', example: '取得訂單失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async getOrder(@Param('id') id: string) {
    try {
      const result = await firstValueFrom(
        this.shopService.send('orders.findOne', id).pipe(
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
      return result
    } catch (error) {
      this.logger.error('getOrder 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得訂單失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Put(':id/pay')
  @ApiOperation({
    summary: '付款訂單',
    description: '更新訂單付款狀態為已付款',
  })
  @ApiParam({
    name: 'id',
    description: '訂單 ID',
    example: 'fbd81ed5-b066-477d-add4-b4533bb6cdd3',
  })
  @ApiResponse({
    status: 200,
    description: '成功付款',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '付款成功' },
        order: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            is_paid: { type: 'boolean', example: true },
            status: { type: 'string', example: 'paid' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '訂單不存在',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '訂單不存在' },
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
        message: { type: 'string', example: '付款失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async payOrder(@Param('id') id: string) {
    try {
      const result = await firstValueFrom(
        this.shopService
          .send('orders.update', {
            id,
            updateOrderDto: {
              is_paid: true,
              status: 'paid',
            },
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
            message: result.message || '付款失敗',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      // 付款成功後，確保購物車已清空（雙重保險）
      const userId = 'guest'
      try {
        const clearResult = await firstValueFrom(
          this.shopService.send('cart.clear', userId).pipe(
            timeout(5000),
            catchError(error => {
              this.logger.warn('付款後清空購物車失敗:', error)
              return of({ success: false, message: '清空購物車失敗' })
            })
          )
        )
        if (clearResult.success) {
          this.logger.log('付款後購物車已清空')
        }
      } catch (error) {
        this.logger.warn('付款後清空購物車時發生錯誤:', error)
        // 即使清空購物車失敗，付款已經完成，繼續執行
      }

      return {
        success: true,
        message: '付款成功',
        order: result.order,
      }
    } catch (error) {
      this.logger.error('payOrder 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '付款失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }
}
