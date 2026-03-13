import { IsString, IsNumber, IsOptional, Min } from 'class-validator'

export class CreateProductDto {
  @IsString()
  title: string

  @IsNumber()
  @Min(0)
  price: number

  @IsNumber()
  @Min(0)
  originPrice: number

  @IsString()
  category: string

  @IsString()
  imageUrl: string

  @IsOptional()
  @IsString()
  description?: string
}
