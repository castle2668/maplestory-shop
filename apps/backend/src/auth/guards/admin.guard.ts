import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common'
import type { Request } from 'express'

interface AuthenticatedRequest extends Request {
  user?: { id: string; email: string; role: string }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const user = request.user

    if (!user || user.role !== 'ADMIN') {
      throw new ForbiddenException('需要管理員權限')
    }

    return true
  }
}
