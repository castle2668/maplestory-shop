import { IsString, IsNumber, IsDateString, Min, Max } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateCouponDto {
  @ApiProperty({
    description: 'Unique coupon code for customers to apply',
    example: 'WELCOME10',
  })
  @IsString()
  code: string

  @ApiProperty({
    description: 'Display name of the coupon',
    example: '新會員九折優惠',
  })
  @IsString()
  title: string

  @ApiProperty({
    description:
      'Discount percentage (1-100). For example, 80 means 20% off (pay 80%)',
    example: 80,
    minimum: 1,
    maximum: 100,
  })
  @IsNumber()
  @Min(1)
  @Max(100)
  percent: number

  @ApiProperty({
    description: 'Expiration date of the coupon in ISO 8601 format',
    example: '2026-12-31T23:59:59.000Z',
  })
  @IsDateString()
  dueDate: string
}
