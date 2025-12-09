import {
  Body,
  Controller,
  Delete,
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
import { catchError, firstValueFrom, timeout } from 'rxjs'

import { AddToCartRequestDto } from './dto/add-to-cart.dto'
import { ApplyCouponRequestDto } from './dto/apply-coupon.dto'
import { UpdateCartItemRequestDto } from './dto/update-cart-item.dto'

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

  @Post('coupon')
  @ApiOperation({
    summary: '套用優惠券',
    description: '將優惠券套用到購物車',
  })
  @ApiResponse({
    status: 200,
    description: '成功套用優惠券',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '優惠券套用成功' },
        coupon: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'BVjQgXGVpIhOGzb2a7h2' },
            code: { type: 'string', example: 'WELCOME10' },
            title: { type: 'string', example: '新會員專屬優惠' },
            percent: { type: 'number', example: 10 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '請求參數錯誤或優惠券無效',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '優惠券不存在或已失效' },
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
        message: { type: 'string', example: '套用優惠券失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async applyCoupon(@Body() applyCouponRequestDto: ApplyCouponRequestDto) {
    try {
      // 使用固定的 guest user ID（前台購物車不需要認證）
      const userId = 'guest'
      const couponCode = applyCouponRequestDto.data.code

      // 調用 shop-service 套用優惠券
      const result = await firstValueFrom(
        this.shopService.send('cart.applyCoupon', { userId, couponCode }).pipe(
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

      // 如果套用失敗，返回適當的錯誤訊息
      if (!result.success) {
        throw new HttpException(
          {
            success: false,
            message: result.message || '優惠券套用失敗',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      return result
    } catch (error) {
      this.logger.error('applyCoupon 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '套用優惠券失敗',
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

  @Put(':id')
  @ApiOperation({
    summary: '更新購物車商品數量',
    description: '更新購物車中指定商品的數量',
  })
  @ApiParam({
    name: 'id',
    description: '產品 ID',
    example: 'nGaukUI48F94H6l3pyBU',
  })
  @ApiResponse({
    status: 200,
    description: '成功更新商品數量',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '商品數量已更新' },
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
    status: 404,
    description: '購物車項目不存在',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '購物車項目不存在' },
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
        message: { type: 'string', example: '更新購物車失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async updateCartItem(
    @Param('id') productId: string,
    @Body() updateCartItemRequestDto: UpdateCartItemRequestDto
  ) {
    try {
      // 使用固定的 guest user ID（前台購物車不需要認證）
      const userId = 'guest'

      // 構建 updateCartItemDto（shop-service 需要 product_id 和 qty）
      const updateCartItemDto = {
        product_id: productId,
        qty: updateCartItemRequestDto.qty,
      }

      // 調用 shop-service 更新購物車項目
      const result = await firstValueFrom(
        this.shopService
          .send('cart.update', { userId, productId, updateCartItemDto })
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

      // 如果更新失敗（例如商品不存在），返回適當的錯誤訊息
      if (!result.success) {
        throw new HttpException(
          {
            success: false,
            message: result.message || '更新購物車失敗',
          },
          HttpStatus.NOT_FOUND
        )
      }

      // 返回符合 Firebase 版本格式的回應
      return {
        success: true,
        message: '商品數量已更新',
      }
    } catch (error) {
      this.logger.error('updateCartItem 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '更新購物車失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Delete(':id')
  @ApiOperation({
    summary: '刪除購物車商品',
    description: '從購物車中移除指定商品',
  })
  @ApiParam({
    name: 'id',
    description: '產品 ID',
    example: 'xQSTfhslr2YGcUyN8Yg7',
  })
  @ApiResponse({
    status: 200,
    description: '成功刪除商品',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '商品已從購物車移除' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '購物車項目不存在',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '購物車項目不存在' },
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
        message: { type: 'string', example: '刪除購物車失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async deleteCartItem(@Param('id') productId: string) {
    try {
      // 使用固定的 guest user ID（前台購物車不需要認證）
      const userId = 'guest'

      // 調用 shop-service 刪除購物車項目
      const result = await firstValueFrom(
        this.shopService.send('cart.remove', { userId, productId }).pipe(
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

      // 如果刪除失敗（例如商品不存在），返回適當的錯誤訊息
      if (!result.success) {
        throw new HttpException(
          {
            success: false,
            message: result.message || '購物車項目不存在',
          },
          HttpStatus.NOT_FOUND
        )
      }

      // 返回符合 Firebase 版本格式的回應
      return {
        success: true,
        message: '商品已從購物車移除',
      }
    } catch (error) {
      this.logger.error('deleteCartItem 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '刪除購物車失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }
}
