import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { AuthService } from './auth.service'
import { GoogleOAuthDto } from './dto/google-oauth.dto'
import { RefreshTokenDto } from './dto/refresh-token.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/oauth/google - Google OAuth 登入
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 限制：每分鐘最多 5 次登入請求
  @Post('oauth/google')
  async googleOAuth(@Body() dto: GoogleOAuthDto) {
    const result = await this.authService.googleOAuth(dto.idToken)

    // 回傳用戶資料、accessToken 和 refreshToken（前端會存在 NextAuth JWT 中）
    return {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    }
  }

  // GET /auth/profile - 取得當前用戶資料（需要登入）
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: { user: { id: string } }) {
    return this.authService.getProfile(req.user.id)
  }

  // POST /auth/refresh - 使用 Refresh Token 更新 Access Token
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // 限制：每分鐘最多 10 次更新請求
  @Post('refresh')
  async refreshToken(@Body() dto: RefreshTokenDto) {
    const result = await this.authService.refreshAccessToken(dto.refreshToken)

    // 回傳新的 accessToken 和 refreshToken
    return {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    }
  }

  // POST /auth/logout - 登出
  @Throttle({ default: { limit: 20, ttl: 60000 } }) // 限制：每分鐘最多 20 次登出請求
  @Post('logout')
  logout() {
    // NextAuth 會處理登出，這裡只是預留端點
    return { message: '登出成功' }
  }
}
