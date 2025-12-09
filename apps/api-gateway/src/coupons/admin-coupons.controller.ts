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

@ApiTags('admin-coupons')
@Controller('admin/coupons')
export class AdminCouponsController {
  private readonly logger = new Logger(AdminCouponsController.name)

  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '取得優惠券列表（後台）',
    description: '取得所有優惠券列表，支援分頁，需要認證',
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
  @ApiQuery({
    name: 'includeDisabled',
    required: false,
    type: Boolean,
    description: '是否包含已停用的優惠券',
    example: true,
  })
  @ApiResponse({
    status: 200,
    description: '成功取得優惠券列表',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        coupons: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'BVjQgXGVpIhOGzb2a7h2' },
              code: { type: 'string', example: 'WELCOME10' },
              title: { type: 'string', example: '新會員專屬優惠' },
              percent: { type: 'number', example: 10 },
              is_enabled: { type: 'boolean', example: true },
              due_date: { type: 'string', example: '2025-12-31T00:00:00Z' },
              createdAt: { type: 'string', example: '2024-01-01T00:00:00Z' },
              updatedAt: { type: 'string', example: '2024-01-01T00:00:00Z' },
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
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async getCoupons(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('includeDisabled') includeDisabled?: string
  ) {
    try {
      const pageNum = page ? parseInt(page, 10) : undefined
      const pageSizeNum = pageSize ? parseInt(pageSize, 10) : undefined
      const includeDisabledBool = includeDisabled === 'true' ? true : undefined

      const result = await firstValueFrom(
        this.shopService
          .send('coupons.findAll', {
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

      if (!result.success) {
        throw new HttpException(
          {
            success: false,
            message: result.message || '取得優惠券列表失敗',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      return {
        success: true,
        coupons: result.coupons,
        pagination: result.pagination,
      }
    } catch (error) {
      this.logger.error('getCoupons 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得優惠券列表失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '取得單一優惠券（後台）',
    description: '根據優惠券 ID 取得優惠券詳細資訊，需要認證',
  })
  @ApiParam({
    name: 'id',
    description: '優惠券 ID',
    example: 'BVjQgXGVpIhOGzb2a7h2',
  })
  @ApiResponse({
    status: 200,
    description: '成功取得優惠券',
  })
  @ApiResponse({
    status: 401,
    description: '未授權，請先登入',
  })
  @ApiResponse({
    status: 404,
    description: '優惠券不存在',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async getCoupon(@Param('id') id: string) {
    try {
      const result = await firstValueFrom(
        this.shopService.send('coupons.findOne', id).pipe(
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
            message: result.message || '取得優惠券失敗',
          },
          HttpStatus.NOT_FOUND
        )
      }

      return result
    } catch (error) {
      this.logger.error('getCoupon 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '取得優惠券失敗',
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
    summary: '建立優惠券（後台）',
    description: '建立新優惠券，需要認證',
  })
  @ApiResponse({
    status: 201,
    description: '成功建立優惠券',
  })
  @ApiResponse({
    status: 400,
    description: '請求參數錯誤',
  })
  @ApiResponse({
    status: 401,
    description: '未授權，請先登入',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async createCoupon(
    @Body()
    body: {
      data: {
        code: string
        title: string
        percent: number
        due_date?: string | Date
        is_enabled?: boolean
      }
    }
  ) {
    try {
      const { data } = body

      if (!data) {
        throw new HttpException(
          {
            success: false,
            message: '缺少優惠券資料',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      // 轉換 due_date 字串為 Date 物件
      const createCouponDto = { ...data }
      if (
        createCouponDto.due_date &&
        typeof createCouponDto.due_date === 'string'
      ) {
        createCouponDto.due_date = new Date(createCouponDto.due_date)
      }

      const result = await firstValueFrom(
        this.shopService.send('coupons.create', createCouponDto).pipe(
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
        const statusCode =
          result.message?.includes('已存在') || result.message?.includes('重複')
            ? HttpStatus.CONFLICT
            : HttpStatus.BAD_REQUEST
        throw new HttpException(
          {
            success: false,
            message: result.message || '建立優惠券失敗',
          },
          statusCode
        )
      }

      return result
    } catch (error) {
      this.logger.error('createCoupon 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '建立優惠券失敗',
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
    summary: '更新優惠券（後台）',
    description: '更新優惠券資訊，需要認證',
  })
  @ApiParam({
    name: 'id',
    description: '優惠券 ID',
    example: 'BVjQgXGVpIhOGzb2a7h2',
  })
  @ApiResponse({
    status: 200,
    description: '成功更新優惠券',
  })
  @ApiResponse({
    status: 400,
    description: '請求參數錯誤',
  })
  @ApiResponse({
    status: 401,
    description: '未授權，請先登入',
  })
  @ApiResponse({
    status: 404,
    description: '優惠券不存在',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async updateCoupon(
    @Param('id') id: string,
    @Body()
    body: {
      data: {
        code?: string
        title?: string
        percent?: number
        due_date?: string | Date
        is_enabled?: boolean
      }
    }
  ) {
    try {
      const { data } = body

      if (!data) {
        throw new HttpException(
          {
            success: false,
            message: '缺少優惠券資料',
          },
          HttpStatus.BAD_REQUEST
        )
      }

      // 轉換 due_date 字串為 Date 物件
      const updateCouponDto = { ...data }
      if (
        updateCouponDto.due_date &&
        typeof updateCouponDto.due_date === 'string'
      ) {
        updateCouponDto.due_date = new Date(updateCouponDto.due_date)
      }

      const result = await firstValueFrom(
        this.shopService
          .send('coupons.update', {
            id,
            updateCouponDto,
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
        const statusCode = result.message?.includes('不存在')
          ? HttpStatus.NOT_FOUND
          : result.message?.includes('已存在') ||
              result.message?.includes('重複')
            ? HttpStatus.CONFLICT
            : HttpStatus.BAD_REQUEST
        throw new HttpException(
          {
            success: false,
            message: result.message || '更新優惠券失敗',
          },
          statusCode
        )
      }

      return result
    } catch (error) {
      this.logger.error('updateCoupon 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '更新優惠券失敗',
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
    summary: '刪除優惠券（後台）',
    description: '刪除優惠券，需要認證',
  })
  @ApiParam({
    name: 'id',
    description: '優惠券 ID',
    example: 'BVjQgXGVpIhOGzb2a7h2',
  })
  @ApiResponse({
    status: 200,
    description: '成功刪除優惠券',
  })
  @ApiResponse({
    status: 401,
    description: '未授權，請先登入',
  })
  @ApiResponse({
    status: 404,
    description: '優惠券不存在',
  })
  @ApiResponse({
    status: 500,
    description: '伺服器錯誤',
  })
  async deleteCoupon(@Param('id') id: string) {
    try {
      const result = await firstValueFrom(
        this.shopService.send('coupons.remove', id).pipe(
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
        const statusCode = result.message?.includes('不存在')
          ? HttpStatus.NOT_FOUND
          : HttpStatus.BAD_REQUEST
        throw new HttpException(
          {
            success: false,
            message: result.message || '刪除優惠券失敗',
          },
          statusCode
        )
      }

      return result
    } catch (error) {
      this.logger.error('deleteCoupon 錯誤:', error)
      if (error instanceof HttpException) {
        throw error
      }
      throw new HttpException(
        {
          success: false,
          message: '刪除優惠券失敗',
          error: error instanceof Error ? error.message : '未知錯誤',
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }
}
