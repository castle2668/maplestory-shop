import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator'

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  title?: string

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number

  @IsOptional()
  @IsNumber()
  @Min(0)
  originPrice?: number

  @IsOptional()
  @IsString()
  category?: string

  @IsOptional()
  @IsString()
  imageUrl?: string

  @IsOptional()
  @IsString()
  description?: string

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean
}
