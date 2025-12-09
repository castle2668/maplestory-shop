import { IsNumber, IsOptional, IsString } from 'class-validator'

export class AddToCartDto {
  @IsString()
  product_id!: string

  @IsNumber()
  @IsOptional()
  qty?: number
}

export class UpdateCartItemDto {
  @IsString()
  product_id!: string

  @IsNumber()
  qty!: number
}
