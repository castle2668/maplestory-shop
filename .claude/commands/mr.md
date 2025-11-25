---
description: 'Generate PR description with reviewer guidance and user content'
allowed-tools: ['bash', 'computer']
---

# Generate PR Description

!git log --oneline dev..HEAD

!git log --format="%h %s%n%n%b%n---" dev..HEAD

!git diff dev..HEAD --name-only

!git diff dev..HEAD --stat

!git rev-parse --abbrev-ref HEAD

**策略：AI 提供 reviewer 友善指引，User Description 專注於 Why、What、How**

## User Description Template (Why, What, How)

**選擇適當模板並專注於核心內容：**

### 📝 User Description Format

```markdown
## What (做了什麼)

[一句話總結這次變更]

### 主要變更

- [變更點 1：具體描述]
- [變更點 2：具體描述]
- [變更點 3：具體描述]

## Why (為什麼要做)

### 背景問題

[描述遇到的問題或需求背景]

### 解決目標

- [目標 1]
- [目標 2]

## How (怎麼實現)

### 技術方案

[簡述採用的技術方案和關鍵設計決策]

### 關鍵實現

- **[模組 A]**: [如何實現]
- **[模組 B]**: [如何實現]

## 驗證方式

### 功能驗證

- [ ] [驗證步驟 1]
- [ ] [驗證步驟 2]

### 測試覆蓋

- [ ] [測試項目 1]
- [ ] [測試項目 2]

## 部署相關

### 環境設定

- [ ] 環境變數：[是否需要更新]
- [ ] 設定檔案：[是否有變更]

### 資料庫

- [ ] Migration：[是否有資料庫變更]
- [ ] 向後相容：[是否有 breaking changes]

### 相依性

- [ ] 新增套件：[列出新的 dependencies]
- [ ] 版本更新：[列出更新的套件]

## 相關資源

### 關聯 Issues/PRs

- Issue: [如有相關 issue，請填入 #123 格式]
- 相關 PR: [如有相關 PR，請填入 #456 格式]

### 文件資源

- 設計文件: [如有相關設計文件，請填入完整 URL]
- API 文件: [如有 API 變更，請填入文件連結]
- 其他參考: [其他相關資源連結]

_註：如無相關資源可刪除對應項目_
```

## Output Requirements

**主要 PR Description 格式：**

```markdown
# [建議的 PR Title]

## 📝 變更說明

[User 填寫的完整 Why/What/How 內容，包含部署相關和相關資源]

- 業務邏輯說明
- 技術方案描述
- 驗證方式
- 部署注意事項
- 相關資源連結
```

**重點：**

- 包含完整的 Why/What/How 內容
- 整合部署相關資訊和相關資源
- 專注於變更的核心說明

**Reviewer Guidance 請使用另一個獨立的 `pr-reviewer-guidance.md` 檔案生成。**

給我完整的 PR description markdown 格式輸出，包含建議的 PR title。
