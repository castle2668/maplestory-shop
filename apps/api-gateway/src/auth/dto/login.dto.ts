import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'

export class LoginDto {
  @ApiProperty({
    description: '使用者電子郵件',
    example: 'admin@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string

  @ApiProperty({
    description: '使用者密碼',
    example: 'admin123',
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  password: string
}
