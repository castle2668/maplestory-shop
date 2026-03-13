import { IsString, IsNumber, IsDateString, Min, Max } from 'class-validator'

export class CreateCouponDto {
  @IsString()
  code: string // 優惠碼，例如 "WELCOME10"

  @IsString()
  title: string // 顯示名稱

  @IsNumber()
  @Min(1)
  @Max(100)
  percent: number // 折扣百分比，例如 80 = 打八折

  @IsDateString()
  dueDate: string // 到期日
}
