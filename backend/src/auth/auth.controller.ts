import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common'
import { AuthService } from './auth.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'
import { GoogleOAuthDto } from './dto/google-oauth.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // POST /auth/register - 註冊
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto.email, dto.password, dto.name)
  }

  // POST /auth/login - 登入
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password)
  }

  // POST /auth/oauth/google - Google OAuth 登入
  @Post('oauth/google')
  googleOAuth(@Body() dto: GoogleOAuthDto) {
    return this.authService.googleOAuth(dto.email, dto.googleId, dto.name)
  }

  // GET /auth/profile - 取得當前用戶資料（需要登入）
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: { user: { id: string } }) {
    return this.authService.getProfile(req.user.id)
  }
}
