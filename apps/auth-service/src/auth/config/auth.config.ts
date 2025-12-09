import { registerAs } from '@nestjs/config'

/**
 * JWT 認證相關配置
 * 使用 registerAs 創建命名空間，提供類型保護
 */
export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'your-secret-key',
  expiresIn: process.env.JWT_EXPIRES_IN || '24h',
}))
