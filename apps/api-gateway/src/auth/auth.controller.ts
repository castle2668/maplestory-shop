import {
  Body,
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import { firstValueFrom } from 'rxjs'

import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authServiceClient: ClientProxy,
    private readonly authService: AuthService
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '使用者登入',
    description:
      '使用電子郵件和密碼進行登入，返回 JWT Token。登入成功後，請複製返回的 access_token，然後點擊右上角的 "Authorize" 按鈕，輸入 "Bearer {access_token}" 來使用需要認證的 API。',
  })
  @ApiResponse({
    status: 200,
    description: '登入成功',
    schema: {
      type: 'object',
      properties: {
        access_token: {
          type: 'string',
          example:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiemVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJuYW1lIjoiQWRtaW4gVXNlciIsImlhdCI6MTYzODM2MDAwMCwiZXhwIjoxNjM4NDQ2NDAwfQ.example',
        },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '1' },
            email: { type: 'string', example: 'admin@example.com' },
            name: { type: 'string', example: 'Admin User' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: '登入失敗，帳號或密碼錯誤',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: '無效的電子郵件或密碼' },
      },
    },
  })
  async login(@Body() loginDto: LoginDto) {
    try {
      // 直接呼叫 auth-service 的 auth.login message pattern
      // auth-service 會驗證帳密並生成 JWT token
      const result = await firstValueFrom(
        this.authServiceClient.send('auth.login', loginDto)
      )
      return result
    } catch (error: unknown) {
      // 處理微服務返回的錯誤
      const errorMessage =
        error instanceof Error ? error.message : '登入失敗，請檢查您的帳號密碼'
      throw new HttpException(errorMessage, HttpStatus.UNAUTHORIZED)
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '使用者登出',
    description: '登出並使 Token 失效',
  })
  @ApiResponse({
    status: 200,
    description: '登出成功',
    schema: {
      example: {
        success: true,
        message: '登出成功',
      },
    },
  })
  async logout(@Body('token') token: string) {
    const result = await firstValueFrom(
      this.authServiceClient.send('auth.logout', { token })
    )
    return result
  }

  @Post('validate')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '驗證 Token',
    description:
      '驗證 JWT Token 是否有效。需要先登入取得 token，然後在右上角 "Authorize" 按鈕中輸入 token。',
  })
  @ApiResponse({
    status: 200,
    description: 'Token 有效',
    schema: {
      example: {
        success: true,
        valid: true,
        user: {
          id: 'user123',
          email: 'admin@example.com',
          name: 'Admin User',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Token 無效或已過期',
    schema: {
      example: {
        success: false,
        valid: false,
        message: 'Token 無效',
      },
    },
  })
  async validateToken(@Request() req) {
    // Passport JWT Strategy 已經驗證 token，req.user 包含使用者資訊
    return {
      success: true,
      valid: true,
      user: req.user,
    }
  }
}
