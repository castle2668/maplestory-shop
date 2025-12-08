import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  Param,
  Query,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { catchError, firstValueFrom, timeout } from 'rxjs'
import { of } from 'rxjs'

@Controller('products')
export class ProductsController {
  private readonly logger = new Logger(ProductsController.name)

  constructor(
    @Inject('SHOP_SERVICE') private readonly shopService: ClientProxy
  ) {}

  @Get('all')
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
  async getProducts(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string
  ) {
    try {
      const pageNum = page ? parseInt(page, 10) : 1
      const pageSizeNum = pageSize ? parseInt(pageSize, 10) : 10
      const result = await firstValueFrom(
        this.shopService
          .send('products.findAll', {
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
}
