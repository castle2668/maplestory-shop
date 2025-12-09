import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

class UpdateProductDataDto {
  @ApiProperty({
    description: '商品標題',
    example: '丈八蛇矛',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string

  @ApiProperty({
    description: '商品分類',
    example: '熱銷商品',
    required: false,
  })
  @IsString()
  @IsOptional()
  category?: string

  @ApiProperty({
    description: '商品圖片 URL',
    example: 'https://example.com/image.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string

  @ApiProperty({ description: '商品價格', example: '14400', required: false })
  @IsString()
  @IsOptional()
  price?: string

  @ApiProperty({ description: '商品原價', example: '17000', required: false })
  @IsString()
  @IsOptional()
  origin_price?: string

  @ApiProperty({ description: '商品描述', required: false })
  @IsString()
  @IsOptional()
  description?: string

  @ApiProperty({ description: '商品內容', required: false })
  @IsString()
  @IsOptional()
  content?: string

  @ApiProperty({ description: '商品數量', example: 100, required: false })
  @IsNumber()
  @IsOptional()
  num?: number

  @ApiProperty({ description: '商品單位', example: '個', required: false })
  @IsString()
  @IsOptional()
  unit?: string

  @ApiProperty({ description: '是否啟用', example: true, required: false })
  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean
}

export class UpdateProductRequestDto {
  @ApiProperty({ description: '商品資料', type: UpdateProductDataDto })
  @ValidateNested()
  @Type(() => UpdateProductDataDto)
  data!: UpdateProductDataDto
}
