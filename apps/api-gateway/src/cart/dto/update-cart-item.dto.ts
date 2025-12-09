import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber } from 'class-validator'

export class UpdateCartItemRequestDto {
  @ApiProperty({
    description: '商品數量',
    example: 2,
  })
  @IsNumber()
  @IsNotEmpty()
  qty!: number
}
