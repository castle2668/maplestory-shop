---
description: '根據今日 git log 產生工作日誌'
allowed-tools: ['bash']
---

# 產生今日工作日誌

請根據今天的 git commit 記錄，整理成簡潔的工作日誌。

## 資料來源

今日 commits：
!git log --oneline --since="midnight" --author="$(git config user.name)"

今日變更檔案：
!git log --since="midnight" --author="$(git config user.name)" --name-only --pretty=format:""

## 輸出格式

- 使用繁體中文
- 單行列點，格式為 `1. xxx`
- 不要標題、小標題、分類
- 合併相關 commit 為同一點（例如多個 fix 同一功能合併為一點）
- 每點描述做了什麼，不需要提到檔案名稱
- 控制在 5~10 點以內
- 如果有非 commit 的工作（例如會議討論、技術評估），可根據對話上下文補充
