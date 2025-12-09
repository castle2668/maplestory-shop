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
  Query,
  UseGuards,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { catchError, firstValueFrom, timeout } from 'rxjs'

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { CreateProductRequestDto } from './dto/create-product.dto'
import { UpdateProductRequestDto } from './dto/update-product.dto'

@ApiTags('products')
@Controller('products')
export class ProductsController {
  private readonly logger = new Logger(ProductsController.name)

  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Get('all')
  @ApiOperation({
    summary: '取得所有商品',
    description: '取得所有啟用的商品列表（不分頁）',
  })
  @ApiResponse({
    status: 200,
    description: '成功取得商品列表',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        products: {
          type: 'array',
          items: { $ref: '#/components/schemas/ProductDto' },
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
        message: { type: 'string', example: '取得產品列表失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async getAllProducts() {
    try {
      const result = await firstValueFrom(
        this.shopService.send('products.findAllProducts', {}).pipe(
          timeout(5000), // 5 秒超時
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
      this.logger.error('getAllProducts 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得產品列表失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Get()
  @ApiOperation({
    summary: '取得商品列表（分頁）',
    description:
      '取得商品列表，支援分頁。前台 API 只返回啟用的商品，後台 API 可選擇包含未啟用的商品',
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
    description: '每頁顯示數量',
    example: 10,
  })
  @ApiQuery({
    name: 'includeDisabled',
    required: false,
    type: Boolean,
    description: '是否包含未啟用的商品（後台使用）',
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: '成功取得商品列表',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        products: {
          type: 'array',
          items: { $ref: '#/components/schemas/ProductDto' },
        },
        pagination: {
          type: 'object',
          properties: {
            total_pages: { type: 'number', example: 4 },
            current_page: { type: 'number', example: 1 },
            has_pre: { type: 'boolean', example: false },
            has_next: { type: 'boolean', example: true },
            category: { type: 'string', example: '' },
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
        message: { type: 'string', example: '取得產品列表失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async getProducts(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('includeDisabled') includeDisabled?: string
  ) {
    try {
      const pageNum = page ? parseInt(page, 10) : 1
      const pageSizeNum = pageSize ? parseInt(pageSize, 10) : 10
      const includeDisabledBool = includeDisabled === 'true' ? true : false

      const result = await firstValueFrom(
        this.shopService
          .send('products.findAll', {
            page: pageNum,
            pageSize: pageSizeNum,
            includeDisabled: includeDisabledBool,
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
      return result
    } catch (error) {
      this.logger.error('getProducts 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得產品列表失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: '取得單一商品詳情',
    description: '根據商品 ID 取得商品詳細資訊',
  })
  @ApiParam({
    name: 'id',
    description: '商品 ID',
    example: 'AKjdp3K93J54sx64ylEw',
  })
  @ApiResponse({
    status: 200,
    description: '成功取得商品詳情',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        product: { $ref: '#/components/schemas/ProductDto' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '商品不存在',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        message: { type: 'string', example: '商品不存在' },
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
        message: { type: 'string', example: '取得產品失敗' },
        error: { type: 'string', example: '服務連接失敗' },
      },
    },
  })
  async getProduct(@Param('id') id: string) {
    try {
      const result = await firstValueFrom(
        this.shopService.send('products.findOne', id).pipe(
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
      this.logger.error('getProduct 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得產品失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '建立商品（後台）',
    description: '建立新商品，需要認證',
  })
  @ApiResponse({
    status: 201,
    description: '成功建立商品',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '商品建立成功' },
        product: { $ref: '#/components/schemas/ProductDto' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '請求參數錯誤',
  })
  @ApiResponse({
    status: 401,
    description: '未授權',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async createProduct(
    @Body() createProductRequestDto: CreateProductRequestDto
  ) {
    try {
      const result = await firstValueFrom(
        this.shopService
          .send('products.create', createProductRequestDto.data)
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
      return result
    } catch (error) {
      this.logger.error('createProduct 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '建立商品失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '更新商品（後台）',
    description: '更新商品資訊，需要認證',
  })
  @ApiParam({
    name: 'id',
    description: '商品 ID',
    example: 'AKjdp3K93J54sx64ylEw',
  })
  @ApiResponse({
    status: 200,
    description: '成功更新商品',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '商品更新成功' },
        product: { $ref: '#/components/schemas/ProductDto' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '請求參數錯誤',
  })
  @ApiResponse({
    status: 401,
    description: '未授權',
  })
  @ApiResponse({
    status: 404,
    description: '商品不存在',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async updateProduct(
    @Param('id') id: string,
    @Body() updateProductRequestDto: UpdateProductRequestDto
  ) {
    try {
      const result = await firstValueFrom(
        this.shopService
          .send('products.update', {
            id,
            updateProductDto: updateProductRequestDto.data,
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
      return result
    } catch (error) {
      this.logger.error('updateProduct 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '更新商品失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '刪除商品（後台）',
    description: '刪除商品，需要認證',
  })
  @ApiParam({
    name: 'id',
    description: '商品 ID',
    example: 'AKjdp3K93J54sx64ylEw',
  })
  @ApiResponse({
    status: 200,
    description: '成功刪除商品',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: '商品刪除成功' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: '未授權',
  })
  @ApiResponse({
    status: 404,
    description: '商品不存在',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async deleteProduct(@Param('id') id: string) {
    try {
      const result = await firstValueFrom(
        this.shopService.send('products.remove', id).pipe(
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
      this.logger.error('deleteProduct 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '刪除商品失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }
}
