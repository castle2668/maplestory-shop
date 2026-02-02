import { IsNumber, Min } from 'class-validator'

export class UpdateCartItemDto {
  @IsNumber()
  @Min(1, { message: '數量至少為 1' })
  quantity: number
}
