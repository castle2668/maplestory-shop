import { Global, Logger, Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'

import { Product } from '../products/entities/product.entity'

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('DatabaseModule')
        const config = {
          type: 'postgres' as const,
          host: configService.get<string>('DB_HOST') || 'localhost',
          port: configService.get<number>('DB_PORT') || 5432,
          username: configService.get<string>('DB_USERNAME') || 'postgres',
          password: configService.get<string>('DB_PASSWORD') || 'postgres',
          database:
            configService.get<string>('DB_DATABASE') || 'maplestory_shop',
          entities: [Product],
          synchronize: false, // 關閉自動同步，避免覆蓋手動修改的結構
          logging: configService.get<string>('NODE_ENV') === 'development',
        }
        logger.log(
          `正在連接到資料庫: ${config.host}:${config.port}/${config.database}`
        )
        return config
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
