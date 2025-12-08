import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
} from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'
import { firstValueFrom } from 'rxjs'

import { LoginDto } from './dto/login.dto'

@Controller('auth')
export class AuthController {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authService: ClientProxy
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const result = await firstValueFrom(
      this.authService.send({ cmd: 'login' }, loginDto)
    )
    return result
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Body('token') token: string) {
    const result = await firstValueFrom(
      this.authService.send({ cmd: 'logout' }, { token })
    )
    return result
  }

  @Post('validate')
  @HttpCode(HttpStatus.OK)
  async validateToken(@Body('token') token: string) {
    const result = await firstValueFrom(
      this.authService.send({ cmd: 'validate_token' }, { token })
    )
    return result
  }
}
