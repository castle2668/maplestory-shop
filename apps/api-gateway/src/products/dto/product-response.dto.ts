import { ApiProperty } from '@nestjs/swagger'

export class ProductDto {
  @ApiProperty({ description: '商品 ID', example: 'AKjdp3K93J54sx64ylEw' })
  id: string

  @ApiProperty({ description: '商品名稱', example: '工地手套' })
  title: string

  @ApiProperty({
    description: '商品描述',
    example: '物品分類：手套 適用職業：全職業 等級需求：10',
  })
  description: string

  @ApiProperty({ description: '商品分類', example: '熱銷商品' })
  category: string

  @ApiProperty({
    description: '商品圖片 URL',
    example:
      'https://storage.googleapis.com/vue-course-api.appspot.com/sealman%2F1580137062345.png',
  })
  imageUrl: string

  @ApiProperty({ description: '商品價格', example: '360' })
  price: string

  @ApiProperty({ description: '商品原價', example: '400' })
  origin_price: string

  @ApiProperty({
    description: '商品內容',
    example: '防禦力：+2 可使用卷軸次數：5',
  })
  content: string

  @ApiProperty({ description: '商品庫存數量', example: 5 })
  num: number

  @ApiProperty({ description: '商品單位', example: '個' })
  unit: string

  @ApiProperty({ description: '是否啟用', example: 1 })
  is_enabled: number

  @ApiProperty({ description: '建立時間', example: '2025-11-25T23:29:00.000Z' })
  createdAt: Date

  @ApiProperty({ description: '更新時間', example: '2025-11-25T23:29:00.000Z' })
  updatedAt: Date
}

export class PaginationDto {
  @ApiProperty({ description: '總頁數', example: 4 })
  total_pages: number

  @ApiProperty({ description: '當前頁碼', example: 1 })
  current_page: number

  @ApiProperty({ description: '是否有上一頁', example: false })
  has_pre: boolean

  @ApiProperty({ description: '是否有下一頁', example: true })
  has_next: boolean

  @ApiProperty({ description: '分類', example: '' })
  category: string
}

export class ProductsResponseDto {
  @ApiProperty({ description: '是否成功', example: true })
  success: boolean

  @ApiProperty({ description: '商品列表', type: () => [ProductDto] })
  products: ProductDto[]
}

export class PaginatedProductsResponseDto {
  @ApiProperty({ description: '是否成功', example: true })
  success: boolean

  @ApiProperty({ description: '商品列表', type: () => [ProductDto] })
  products: ProductDto[]

  @ApiProperty({ description: '分頁資訊', type: () => PaginationDto })
  pagination: PaginationDto
}

export class ProductDetailResponseDto {
  @ApiProperty({ description: '是否成功', example: true })
  success: boolean

  @ApiProperty({ description: '商品詳情', type: () => ProductDto })
  product: ProductDto
}

export class ErrorResponseDto {
  @ApiProperty({ description: '是否成功', example: false })
  success: boolean

  @ApiProperty({ description: '錯誤訊息', example: '取得產品列表失敗' })
  message: string

  @ApiProperty({
    description: '錯誤詳情',
    example: '服務連接失敗',
    required: false,
  })
  error?: string
}
