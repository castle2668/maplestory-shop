import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Response,
} from '@nestjs/common'
import type { Response as ExpressResponse } from 'express'
import { AuthService } from './auth.service'
import { GoogleOAuthDto } from './dto/google-oauth.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // POST /auth/oauth/google - Google OAuth 登入
  @Post('oauth/google')
  async googleOAuth(
    @Body() dto: GoogleOAuthDto,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const result = await this.authService.googleOAuth(
      dto.email,
      dto.googleId,
      dto.name,
    )

    // 設置 httpOnly cookie
    res.cookie('accessToken', result.accessToken, {
      httpOnly: true, // 防止 XSS 攻擊，JavaScript 無法存取
      secure: process.env.NODE_ENV === 'production', // 生產環境使用 HTTPS
      sameSite: 'lax', // CSRF 防護
      maxAge: 15 * 60 * 1000, // 15 分鐘（與 JWT expiresIn 一致）
    })

    // 回傳用戶資料（不包含 accessToken，因為已存在 cookie）
    return { user: result.user }
  }

  // GET /auth/profile - 取得當前用戶資料（需要登入）
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: { user: { id: string } }) {
    return this.authService.getProfile(req.user.id)
  }

  // POST /auth/logout - 登出（清除 cookie）
  @Post('logout')
  logout(@Response({ passthrough: true }) res: ExpressResponse) {
    res.clearCookie('accessToken')
    return { message: '登出成功' }
  }
}
