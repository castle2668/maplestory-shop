import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: 'Product display title',
    example: '楓葉劍',
  })
  @IsOptional()
  @IsString()
  title?: string

  @ApiPropertyOptional({
    description: 'Selling price of the product (minimum 0)',
    example: 1500,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number

  @ApiPropertyOptional({
    description: 'Original price before discount (minimum 0)',
    example: 2000,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  originPrice?: number

  @ApiPropertyOptional({
    description: 'Product category for filtering',
    example: 'weapon',
  })
  @IsOptional()
  @IsString()
  category?: string

  @ApiPropertyOptional({
    description: 'URL of the product image',
    example: 'https://example.com/images/maple-sword.png',
  })
  @IsOptional()
  @IsString()
  imageUrl?: string

  @ApiPropertyOptional({
    description: 'Detailed description of the product',
    example: '傳說中的楓葉劍，攻擊力極高',
  })
  @IsOptional()
  @IsString()
  description?: string

  @ApiPropertyOptional({
    description: 'Whether the product is active and visible to customers',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean
}
