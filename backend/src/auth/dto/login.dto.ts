import { IsEmail, IsString } from 'class-validator'

export class LoginDto {
  @IsEmail({}, { message: 'Email 格式不正確' })
  email: string

  @IsString()
  password: string
}
