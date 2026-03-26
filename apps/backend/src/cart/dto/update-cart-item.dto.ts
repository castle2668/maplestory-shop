import { IsNumber, Min } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class UpdateCartItemDto {
  @ApiProperty({
    description: 'Updated quantity of the cart item (minimum 1)',
    example: 2,
    minimum: 1,
  })
  @IsNumber()
  @Min(1, { message: '數量至少為 1' })
  quantity: number
}
