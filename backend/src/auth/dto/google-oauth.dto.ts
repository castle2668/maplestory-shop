import { IsEmail, IsString, IsOptional } from 'class-validator'

export class GoogleOAuthDto {
  @IsEmail()
  email: string

  @IsString()
  googleId: string

  @IsString()
  @IsOptional()
  name?: string
}
