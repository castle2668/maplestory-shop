import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateProductDto {
  @IsString()
  title!: string

  @IsString()
  @IsOptional()
  category?: string

  @IsString()
  @IsOptional()
  imageUrl?: string

  @IsNumber()
  price!: number

  @IsNumber()
  @IsOptional()
  origin_price?: number

  @IsString()
  @IsOptional()
  description?: string

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean
}

export class UpdateProductDto {
  @IsString()
  @IsOptional()
  title?: string

  @IsString()
  @IsOptional()
  category?: string

  @IsString()
  @IsOptional()
  imageUrl?: string

  @IsNumber()
  @IsOptional()
  price?: number

  @IsNumber()
  @IsOptional()
  origin_price?: number

  @IsString()
  @IsOptional()
  description?: string

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean
}
