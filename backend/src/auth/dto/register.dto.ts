import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator'

export class RegisterDto {
  @IsEmail({}, { message: 'Email 格式不正確' })
  email: string

  @IsString()
  @MinLength(6, { message: '密碼至少需要 6 個字元' })
  password: string

  @IsOptional()
  @IsString()
  name?: string
}
