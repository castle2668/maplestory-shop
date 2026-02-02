import { Injectable } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'

// 用來保護需要登入的 API
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
