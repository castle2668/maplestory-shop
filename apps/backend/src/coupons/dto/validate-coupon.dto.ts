import { IsString } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class ValidateCouponDto {
  @ApiProperty({
    description: 'Coupon code to validate and apply to the cart',
    example: 'WELCOME10',
  })
  @IsString()
  code: string
}
