# 在沒有後端支援時新增 Sidebar 項目

本文說明在等待後端 API 完成之前，如何暫時在 Next.js／React 專案中加入新的側邊選單（Sidebar）功能。此做法僅適用於開發期先行顯示功能模組，待後端實作完成後再回復由 API 控制。

#### 步驟一：修改 permissionSlice.ts 增加權限資料

專案中的權限通常由後端回傳。沒有後端支援時，需要將需要的模組手動加進 redux 的權限狀態。打開 permissionSlice.ts，在 reducer 中找到 setModulePermissions 與 setAvailableModulePermissions，在原有資料的基礎上加入新模組與子權限：

```typescript
setModulePermissions: (state, action: PayloadAction<Module[]>) => {
  state.modules = [
    ...action.payload,
    {
      id: 'AIR_CONDITIONING_MANAGEMENT',
      text: '空調管理',
      permissions: {
        read: { enabled: false, id: null },
        manage: { enabled: false, id: null },
        export: { enabled: false, id: null },
      },
      subItems: [
        {
          id: 'AIR_CONDITIONING_MANAGEMENT.ENERGY_OVERVIEW',
          text: '能源總覽',
          permissions: {
            read: { enabled: true, id: 'a87d50c2-0000-0000-0000-000000000053' },
            manage: { enabled: true, id: 'a87d50c2-0000-0000-0000-000000000054' },
            export: { enabled: false, id: null },
            category: 'AIR_CONDITIONING_MANAGEMENT',
          },
        },
      ],
    },
  ]
},
setAvailableModulePermissions: (state, action: PayloadAction<AvailableModule[]>) => {
  state.availableModules = [
    ...action.payload,
    {
      canExportPermission: false,
      canManagePermission: true,
      canReadPermission: true,
      category: 'AIR_CONDITIONING_MANAGEMENT.ENERGY_OVERVIEW',
    },
  ]
}
```

此段代碼把空調管理模組和其子項「能源總覽」的權限寫死，方便前端暫時顯示。

#### 步驟二：修改 menuData.ts 新增選單項目與 i18n 映射

在 menuData.ts 中，INITIAL_MENU_DATA 定義了側邊選單。將新的模組加入此陣列：

```typescript
const INITIAL_MENU_DATA: MenuData = [
  // ...其他項目
  {
    id: 'AIR_CONDITIONING_MANAGEMENT',
    text: '空調管理',
    path: '/air-conditioning-management',
    icon: 'AirConditioningIcon',
    open: false,
    selected: false,
    subItems: [
      {
        id: 'AIR_CONDITIONING_MANAGEMENT.ENERGY_OVERVIEW',
        text: '能源總覽',
        path: '/air-conditioning-management/energy-overview',
        selected: false,
      },
    ],
  },
]
```

如果使用 i18n，別忘了在 i18nKeyMap 補上對應的鍵，並在語言文件 en.json、zh-TW.json 中新增翻譯：

```typescript
export const i18nKeyMap = {
  // ...既有映射
  AIR_CONDITIONING_MANAGEMENT: 'SIDE_MENU.AIR_CONDITIONING',
  'AIR_CONDITIONING_MANAGEMENT.ENERGY_OVERVIEW': 'SIDE_MENU.ENERGY_OVERVIEW',
}
```

#### 步驟三：在 app 目錄新增對應頁面骨架

最後，在 app/air-conditioning-management/energy-overview/page.tsx 建立頁面檔案，提供簡單的 React 組件以顯示暫時內容：

```typescript
'use client'

import React from 'react'
import { Box, Typography } from '@mui/material'

export default function EnergyOverviewPage() {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ mb: 1 }}>
        空調管理｜能源總覽
      </Typography>
      <Typography variant="body2" color="text.secondary">
        （開發中）這是暫時頁面骨架，待後端 API 完成後接上實際資料。
      </Typography>
    </Box>
  )
}
```
