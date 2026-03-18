import { IsString, IsNumber, IsOptional, Min } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateProductDto {
  @ApiProperty({
    description: 'Product display title',
    example: '楓葉劍',
  })
  @IsString()
  title: string

  @ApiProperty({
    description: 'Selling price of the product (minimum 0)',
    example: 1500,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  price: number

  @ApiProperty({
    description: 'Original price before discount (minimum 0)',
    example: 2000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  originPrice: number

  @ApiProperty({
    description: 'Product category for filtering',
    example: 'weapon',
  })
  @IsString()
  category: string

  @ApiProperty({
    description: 'URL of the product image',
    example: 'https://example.com/images/maple-sword.png',
  })
  @IsString()
  imageUrl: string

  @ApiPropertyOptional({
    description: 'Detailed description of the product',
    example: '傳說中的楓葉劍，攻擊力極高',
  })
  @IsOptional()
  @IsString()
  description?: string
}
