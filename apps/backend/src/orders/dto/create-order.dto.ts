import { IsString, IsOptional, IsEmail } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateOrderDto {
  @ApiPropertyOptional({
    description: 'Coupon code to apply to this order',
    example: 'WELCOME10',
  })
  @IsOptional()
  @IsString()
  couponCode?: string

  @ApiPropertyOptional({
    description: 'Optional message from the buyer',
    example: '請在週末配送，謝謝',
  })
  @IsOptional()
  @IsString()
  message?: string

  @ApiProperty({
    description: 'Full name of the recipient',
    example: '王小明',
  })
  @IsString()
  recipientName: string

  @ApiProperty({
    description: 'Phone number of the recipient',
    example: '0912345678',
  })
  @IsString()
  recipientPhone: string

  @ApiProperty({
    description: 'Delivery address of the recipient',
    example: '台北市中正區忠孝東路一段1號',
  })
  @IsString()
  recipientAddress: string

  @ApiProperty({
    description: 'Email address of the recipient for order confirmation',
    example: 'buyer@example.com',
  })
  @IsEmail()
  recipientEmail: string
}
