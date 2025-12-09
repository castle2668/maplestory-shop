import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsArray,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

class OrderProductDto {
  @ApiProperty({ description: '商品 ID', example: 'AKjdp3K93J54sx64ylEw' })
  @IsString()
  product_id!: string

  @ApiProperty({ description: '商品數量', example: 2 })
  @IsNumber()
  qty!: number

  @ApiProperty({ description: '商品小計', example: 28800 })
  @IsNumber()
  final_total!: number
}

class CouponDto {
  @ApiProperty({ description: '優惠券 ID', example: 'BVjQgXGVpIhOGzb2a7h2' })
  @IsString()
  id!: string

  @ApiProperty({ description: '優惠券代碼', example: 'WELCOME10' })
  @IsString()
  code!: string

  @ApiProperty({ description: '優惠券標題', example: '新會員專屬優惠' })
  @IsString()
  title!: string

  @ApiProperty({ description: '折扣百分比', example: 10 })
  @IsNumber()
  percent!: number
}

class OrderDataDto {
  @ApiProperty({
    description: '使用者資訊',
    example: {
      name: 'John',
      email: 'john@example.com',
      tel: '0912345678',
      address: '台北市',
    },
  })
  @IsObject()
  user!: {
    name: string
    email: string
    tel: string
    address: string
  }

  @ApiProperty({
    description: '訂單備註',
    example: '請小心輕放',
    required: false,
  })
  @IsString()
  @IsOptional()
  message?: string

  @ApiProperty({ description: '訂單商品列表', type: () => [OrderProductDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderProductDto)
  products!: OrderProductDto[]

  @ApiProperty({ description: '訂單總金額', example: 114000 })
  @IsNumber()
  total!: number

  @ApiProperty({ description: '訂單最終金額（含折扣）', example: 102600 })
  @IsNumber()
  final_total!: number

  @ApiProperty({ description: '優惠券資訊', type: CouponDto, required: false })
  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => CouponDto)
  coupon?: CouponDto
}

export class CreateOrderRequestDto {
  @ApiProperty({ description: '訂單資料', type: OrderDataDto })
  @IsObject()
  @ValidateNested()
  @Type(() => OrderDataDto)
  data!: OrderDataDto
}
