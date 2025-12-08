import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { firstValueFrom } from 'rxjs'

import { LoginDto } from './dto/login.dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authService: ClientProxy
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '使用者登入',
    description: '使用電子郵件和密碼進行登入，返回 JWT Token',
  })
  @ApiResponse({
    status: 200,
    description: '登入成功',
    schema: {
      example: {
        success: true,
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: {
          id: 'user123',
          email: 'admin@example.com',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: '登入失敗，帳號或密碼錯誤',
    schema: {
      example: {
        success: false,
        message: '帳號或密碼錯誤',
      },
    },
  })
  async login(@Body() loginDto: LoginDto) {
    const result = await firstValueFrom(
      this.authService.send({ cmd: 'login' }, loginDto)
    )
    return result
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
      this.authService.send({ cmd: 'logout' }, { token })
    )
    return result
  }

  @Post('validate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '驗證 Token',
    description: '驗證 JWT Token 是否有效',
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
  async validateToken(@Body('token') token: string) {
    const result = await firstValueFrom(
      this.authService.send({ cmd: 'validate_token' }, { token })
    )
    return result
  }
}
