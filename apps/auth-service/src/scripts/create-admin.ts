import * as bcrypt from 'bcryptjs'
import { DataSource } from 'typeorm'

import { User } from '../users/entities/user.entity'

async function createAdmin() {
  // 建立資料庫連接
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'maplestory_shop',
    entities: [User],
    synchronize: true, // 自動建立資料表
  })

  try {
    await dataSource.initialize()
    console.log('✅ 資料庫連接成功')
    console.log('✅ 資料表已同步')

    const userRepository = dataSource.getRepository(User)

    // 檢查是否已存在管理員
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@example.com' },
    })

    if (existingAdmin) {
      console.log('⚠️  管理員帳號已存在，更新密碼...')
      const hashedPassword = await bcrypt.hash('admin123', 10)
      existingAdmin.password = hashedPassword
      existingAdmin.isAdmin = true
      existingAdmin.isActive = true
      await userRepository.save(existingAdmin)
      console.log('✅ 管理員帳號已更新')
    } else {
      // 建立新管理員
      const hashedPassword = await bcrypt.hash('admin123', 10)
      const admin = userRepository.create({
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        isAdmin: true,
        isActive: true,
      })

      await userRepository.save(admin)
      console.log('✅ 管理員帳號已建立')
    }

    console.log('\n📋 管理員帳號資訊：')
    console.log('   Email: admin@example.com')
    console.log('   Password: admin123')
    console.log('   Name: Admin User')
  } catch (error) {
    console.error('❌ 建立管理員帳號失敗:', error)
    process.exit(1)
  } finally {
    await dataSource.destroy()
  }
}

// 執行腳本
createAdmin()
