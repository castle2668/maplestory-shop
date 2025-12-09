import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'

export class CreateCouponDto {
  @IsString()
  code!: string

  @IsString()
  title!: string

  @IsNumber()
  percent!: number

  @IsDateString()
  @IsOptional()
  due_date?: string

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean
}

export class UpdateCouponDto {
  @IsString()
  @IsOptional()
  code?: string

  @IsString()
  @IsOptional()
  title?: string

  @IsNumber()
  @IsOptional()
  percent?: number

  @IsDateString()
  @IsOptional()
  due_date?: string

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean
}

export class ApplyCouponDto {
  @IsString()
  code!: string
}
