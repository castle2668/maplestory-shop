import { Global, Logger, Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'

import { User } from '../users/entities/user.entity'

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
          entities: [User],
          synchronize: configService.get<string>('NODE_ENV') === 'development', // 開發環境自動同步
          logging: configService.get<string>('NODE_ENV') === 'development',
        }
        logger.log(
          `正在連接到資料庫: ${config.host}:${config.port}/${config.database}`
        )
        return config
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([User]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
