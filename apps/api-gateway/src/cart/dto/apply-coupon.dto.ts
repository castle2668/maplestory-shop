import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsObject, IsString, ValidateNested } from 'class-validator'

class CouponDataDto {
  @ApiProperty({
    description: '優惠券代碼',
    example: 'WELCOME10',
  })
  @IsString()
  code!: string
}

export class ApplyCouponRequestDto {
  @ApiProperty({
    description: '優惠券資料',
    type: CouponDataDto,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => CouponDataDto)
  data!: CouponDataDto
}
