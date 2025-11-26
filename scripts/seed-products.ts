import { config } from 'dotenv'
import { resolve } from 'path'

// 先載入環境變數（必須在 import Firebase 模組之前）
const projectRoot = process.cwd()
config({ path: resolve(projectRoot, '.env.local') })
config({ path: resolve(projectRoot, '.env') })

// 驗證環境變數
if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
  console.error('❌ 錯誤：無法載入 Firebase API Key')
  console.error('請確認 .env.local 檔案存在且包含 NEXT_PUBLIC_FIREBASE_API_KEY')
  process.exit(1)
}

console.log('✓ 環境變數載入成功')

/**
 * 將 mock 資料中的 products 匯入到 Firebase Firestore
 */
async function seedProducts() {
  // 使用動態 import，確保環境變數在 Firebase 模組載入前已經設定
  const { addDocument } = await import('../src/lib/firebase/firestore')
  const { adminSignIn } = await import('../src/lib/firebase/auth')
  const { products } = await import('../src/mock/seed-data')

  // 先進行身份驗證（如果 Firestore 規則要求）
  const adminEmail = process.env.FIREBASE_ADMIN_EMAIL
  const adminPassword = process.env.FIREBASE_ADMIN_PASSWORD

  if (adminEmail && adminPassword) {
    try {
      console.log('🔐 正在進行身份驗證...')
      await adminSignIn(adminEmail, adminPassword)
      console.log('✓ 身份驗證成功\n')
    } catch (error) {
      console.error(
        '❌ 身份驗證失敗:',
        error instanceof Error ? error.message : error
      )
      console.error(
        '\n💡 提示：如果 Firestore 規則允許未認證寫入，可以跳過身份驗證'
      )
      console.error('   請在 Firestore Console 中設定規則：')
      console.error('   allow write: if true;  // 僅開發階段\n')
    }
  } else {
    console.warn('⚠️  未設定管理員帳號')
    console.warn('   如果 Firestore 規則要求身份驗證，請在 .env.local 中設定：')
    console.warn('   FIREBASE_ADMIN_EMAIL=your_email@example.com')
    console.warn('   FIREBASE_ADMIN_PASSWORD=your_password')
    console.warn(
      '\n   或者暫時修改 Firestore 規則允許未認證寫入（僅開發階段）\n'
    )
  }

  console.log('🚀 開始匯入 products 資料到 Firebase...')
  console.log(`📦 總共有 ${products.length} 個商品需要匯入\n`)

  let successCount = 0
  let errorCount = 0

  for (let i = 0; i < products.length; i++) {
    const product = products[i]
    try {
      // 移除 id 欄位，讓 Firebase 自動產生新的 ID
      const { id: _id, ...productData } = product

      // 確保 num 欄位存在，如果沒有則設為 0
      const dataToAdd = {
        ...productData,
        num: productData.num ?? 0,
      }

      await addDocument('products', dataToAdd)
      successCount++
      console.log(`✓ [${i + 1}/${products.length}] 已匯入: ${product.title}`)
    } catch (error) {
      errorCount++
      const errorMsg = error instanceof Error ? error.message : String(error)
      console.error(
        `✗ [${i + 1}/${products.length}] 匯入失敗: ${product.title} - ${errorMsg}`
      )

      // 如果是權限錯誤，提供解決方案
      if (errorMsg.includes('PERMISSION_DENIED')) {
        console.error('   💡 解決方案：')
        console.error('   1. 在 Firestore Console 中暫時修改規則為：')
        console.error('      allow write: if true;  // 僅開發階段')
        console.error('   2. 或在 .env.local 中設定管理員帳號進行身份驗證')
        console.error('')
      }
    }
  }

  console.log('\n' + '='.repeat(50))
  console.log('✅ 匯入完成！')
  console.log(`成功: ${successCount} 個`)
  if (errorCount > 0) {
    console.log(`失敗: ${errorCount} 個`)
  }
  console.log('='.repeat(50))
}

// 執行匯入
seedProducts()
  .then(() => {
    console.log('\n🎉 所有操作完成')
    process.exit(0)
  })
  .catch(error => {
    console.error('\n❌ 發生錯誤:', error)
    process.exit(1)
  })
