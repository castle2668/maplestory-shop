# .claude/ 目錄說明

這個目錄包含了為 Claude Code 實例間協作而設計的文檔，幫助未來的 Claude Code 實例快速理解專案並高效協作。

## 文檔結構

### 📋 [collaboration.md](./collaboration.md)

**Claude Code 協作指南** - 專案概述、協作原則、工作流程和注意事項

**包含內容：**

- 專案功能概述
- 協作基本原則
- 新功能開發、Bug 修復、重構優化的工作流程
- 權限管理、國際化、性能考慮等注意事項
- 代碼審查要點和版本控制規範

### 🔧 [workflows.md](./workflows.md)

**開發工作流程** - 詳細的開發流程和實踐指南

**包含內容：**

- 開發環境設置和檢查
- 新功能開發的完整步驟（從分析到部署）
- Bug 修復和重構的標準流程
- 測試策略和代碼品質檢查
- 版本控制和部署流程

### 📝 [coding-standards.md](./coding-standards.md)

**代碼規範** - 專案的代碼風格和最佳實踐

**包含內容：**

- TypeScript 規範（介面、類型、枚舉）
- React 組件規範（函數組件、Hooks、狀態管理）
- 文件命名和組織規範
- Material-UI 使用規範
- API 和數據處理規範
- 國際化和性能優化規範

### 🔍 [troubleshooting.md](./troubleshooting.md)

**疑難排解指南** - 常見問題解決方案和調試技巧

**包含內容：**

- 開發環境問題（Node.js、套件、端口）
- 構建和部署問題（TypeScript、ESLint、構建失敗）
- 運行時問題（Redux、API、組件渲染）
- 常見錯誤和解決方案
- 性能問題和調試工具

## 使用指南

### 🚀 快速開始

1. 首先閱讀 `collaboration.md` 了解專案概述和協作原則
2. 查看 `workflows.md` 理解開發流程
3. 參考 `coding-standards.md` 遵循代碼規範
4. 遇到問題時查閱 `troubleshooting.md`

### 📖 深入學習

- 配合主目錄的 `CLAUDE.md` 了解技術架構
- 閱讀 `README.md` 理解專案背景
- 查看 `package.json` 了解可用指令
- 檢查配置文件（`tsconfig.json`、`eslint.config.mjs` 等）

### 🎯 針對性使用

- **新手開發者**: 按順序閱讀所有文檔
- **有經驗開發者**: 重點查看 `collaboration.md` 和 `coding-standards.md`
- **問題排查**: 直接查閱 `troubleshooting.md`
- **流程規範**: 參考 `workflows.md`

## 維護說明

### 更新時機

- 專案架構重大變更時
- 新增重要開發工具或流程時
- 發現常見問題和解決方案時
- 代碼規範調整時

### 更新責任

- 所有 Claude Code 實例都應該在適當時候更新這些文檔
- 重大變更應該同步更新 `CLAUDE.md`
- 保持文檔的準確性和實用性

### 版本控制

- 文檔變更應該包含在正常的 git 提交中
- 使用描述性的提交消息說明文檔變更
- 重要變更可以在 commit body 中詳細說明

## 協作建議

1. **保持一致性**: 所有 Claude Code 實例應該遵循這些文檔中的指導
2. **持續改進**: 發現更好的做法時，及時更新文檔
3. **經驗分享**: 將解決的問題和經驗添加到相應文檔中
4. **用戶友好**: 保持文檔的可讀性和實用性

這個目錄的目標是創建一個自我完善的協作環境，讓每個 Claude Code 實例都能快速上手並高效協作。
