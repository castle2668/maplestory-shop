import { IsString, IsNumber, Min } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class AddToCartDto {
  @ApiProperty({
    description: 'The unique identifier of the product to add',
    example: 'clx1234567890abcdef',
  })
  @IsString()
  productId: string

  @ApiProperty({
    description: 'Quantity of the product to add (minimum 1)',
    example: 1,
    minimum: 1,
  })
  @IsNumber()
  @Min(1, { message: '數量至少為 1' })
  quantity: number
}
