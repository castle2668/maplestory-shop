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

  @IsString()
  price!: string

  @IsString()
  @IsOptional()
  origin_price?: string

  @IsString()
  @IsOptional()
  description?: string

  @IsString()
  @IsOptional()
  content?: string

  @IsNumber()
  @IsOptional()
  num?: number

  @IsString()
  @IsOptional()
  unit?: string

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

  @IsString()
  @IsOptional()
  price?: string

  @IsString()
  @IsOptional()
  origin_price?: string

  @IsString()
  @IsOptional()
  description?: string

  @IsString()
  @IsOptional()
  content?: string

  @IsNumber()
  @IsOptional()
  num?: number

  @IsString()
  @IsOptional()
  unit?: string

  @IsBoolean()
  @IsOptional()
  is_enabled?: boolean
}
