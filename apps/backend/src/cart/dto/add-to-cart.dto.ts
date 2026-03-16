import { IsString, IsNumber, Min } from 'class-validator'

export class AddToCartDto {
  @IsString()
  productId: string

  @IsNumber()
  @Min(1, { message: '數量至少為 1' })
  quantity: number
}
