import { IsString, IsOptional, IsEmail } from 'class-validator'

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  couponCode?: string // 優惠碼

  @IsOptional()
  @IsString()
  message?: string // 買家留言

  @IsString()
  recipientName: string

  @IsString()
  recipientPhone: string

  @IsString()
  recipientAddress: string

  @IsEmail()
  recipientEmail: string
}
