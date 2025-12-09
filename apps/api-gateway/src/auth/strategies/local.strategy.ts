import { Injectable, UnauthorizedException } from '@nestjs/common'
import { Inject } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { PassportStrategy } from '@nestjs/passport'
import { Strategy } from 'passport-local'
import { firstValueFrom, timeout } from 'rxjs'

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authService: ClientProxy
  ) {
    super({
      usernameField: 'email', // 使用 email 作為使用者名稱欄位
    })
  }

  async validate(
    email: string,
    password: string
  ): Promise<{ id: string; email: string; name: string } | null> {
    try {
      console.log(`[LocalStrategy] Validating user: ${email}`)
      // 透過 microservice 驗證使用者，添加超時處理
      const user = await firstValueFrom(
        this.authService.send('auth.validate_user', { email, password }).pipe(
          timeout(5000) // 5 秒超時
        )
      )
      console.log(
        `[LocalStrategy] User validation result:`,
        user ? 'success' : 'failed'
      )
      if (!user) {
        throw new UnauthorizedException('無效的電子郵件或密碼')
      }
      return user
    } catch (error) {
      // 如果是 UnauthorizedException，直接拋出
      if (error instanceof UnauthorizedException) {
        throw error
      }
      // 其他錯誤（如 microservice 連接失敗）也拋出 401
      console.error('[LocalStrategy] Validate error:', error)
      const errorDetails: {
        message?: string
        name?: string
        code?: string | number
        stack?: string
      } = {
        message: error?.message,
        name: error?.name,
        stack: error?.stack,
      }
      if ('code' in error) {
        errorDetails.code = (error as { code?: string | number }).code
      }
      console.error('[LocalStrategy] Error details:', errorDetails)
      throw new UnauthorizedException('認證服務暫時無法使用，請稍後再試')
    }
  }
}
