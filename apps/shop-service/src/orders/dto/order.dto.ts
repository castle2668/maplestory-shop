import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'

export class OrderProductDto {
  @IsString()
  product_id!: string

  @IsNumber()
  qty!: number

  @IsNumber()
  final_total!: number
}

class UserDto {
  @IsString()
  name!: string

  @IsString()
  email!: string

  @IsString()
  tel!: string

  @IsString()
  address!: string
}

export class CreateOrderDto {
  @IsObject()
  @ValidateNested()
  @Type(() => UserDto)
  user!: UserDto

  @IsString()
  @IsOptional()
  message?: string

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderProductDto)
  products!: OrderProductDto[]

  @IsNumber()
  total!: number

  @IsNumber()
  final_total!: number

  @IsOptional()
  coupon?: {
    id: string
    code: string
    title: string
    percent: number
  }
}

export class UpdateOrderDto {
  @IsBoolean()
  @IsOptional()
  is_paid?: boolean

  @IsString()
  @IsOptional()
  status?: string
}
