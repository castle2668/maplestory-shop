import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  Post,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { catchError, firstValueFrom, timeout } from 'rxjs'

import { AddToCartRequestDto } from './dto/add-to-cart.dto'

@ApiTags('cart')
@Controller('cart')
export class CartController {
  private readonly logger = new Logger(CartController.name)

  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Get()
  @ApiOperation({
    summary: '取得購物車內容',
    description: '取得購物車內容，包含商品資訊、總金額等',
  })
  @ApiResponse({
    status: 200,
    description: '成功取得購物車內容',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            carts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', example: 'nGaukUI48F94H6l3pyBU' },
                  product_id: {
                    type: 'string',
                    example: 'nGaukUI48F94H6l3pyBU',
                  },
                  qty: { type: 'number', example: 1 },
                  final_total: { type: 'number', example: 14400 },
                  product: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', example: 'nGaukUI48F94H6l3pyBU' },
                      title: { type: 'string', example: '丈八蛇矛' },
                      imageUrl: {
                        type: 'string',
                        example:
                          'https://storage.googleapis.com/vue-course-api.appspot.com/sealman%2F1580137216816.png',
                      },
                      price: { type: 'number', example: 14400 },
                      origin_price: { type: 'string', example: '17000' },
                      category: { type: 'string', example: '熱銷商品' },
                    },
                  },
                },
              },
            },
            total: { type: 'number', example: 14400 },
            final_total: { type: 'number', example: 14400 },
            coupon: { type: 'object', nullable: true, example: null },
          },
        },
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
        message: { type: 'string', example: '取得購物車失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async getCart() {
    try {
      // 使用固定的 guest user ID（前台購物車不需要認證）
      const userId = 'guest'

      // 調用 shop-service 取得購物車
      const result = await firstValueFrom(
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

      return result
    } catch (error) {
      this.logger.error('getCart 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得購物車失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Post()
  @ApiOperation({
    summary: '加入購物車',
    description: '將商品加入購物車，如果商品已存在則增加數量',
  })
  @ApiResponse({
    status: 200,
    description: '成功加入購物車',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '商品已加入購物車' },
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
        message: { type: 'string', example: '請求參數錯誤' },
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
        message: { type: 'string', example: '加入購物車失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async addToCart(@Body() addToCartRequestDto: AddToCartRequestDto) {
    try {
      // 使用固定的 guest user ID（前台購物車不需要認證）
      const userId = 'guest'

      // 提取購物車項目資料
      const addToCartDto = {
        product_id: addToCartRequestDto.data.product_id,
        qty: addToCartRequestDto.data.qty || 1,
      }

      // 調用 shop-service 加入購物車
      const result = await firstValueFrom(
        this.shopService.send('cart.add', { userId, addToCartDto }).pipe(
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
      this.logger.error('addToCart 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '加入購物車失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }
}
