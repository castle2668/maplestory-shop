import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

class CartItemDataDto {
  @ApiProperty({
    description: '產品 ID',
    example: 'Zv8BpGaIHGFFT1ZmHWps',
  })
  @IsString()
  @IsNotEmpty()
  product_id!: string

  @ApiProperty({
    description: '數量',
    example: 1,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  qty?: number
}

export class AddToCartRequestDto {
  @ApiProperty({
    description: '購物車項目資料',
    type: CartItemDataDto,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => CartItemDataDto)
  data!: CartItemDataDto
}
