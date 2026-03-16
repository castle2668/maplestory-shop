import { Module, Global } from '@nestjs/common'
import { PrismaService } from './prisma.service'

@Global() // 讓 PrismaService 全域可用，不需每個模組都 import
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
