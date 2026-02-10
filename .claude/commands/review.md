---
description: 審查當前工作目錄下的程式碼變更 (包含 Staged 與 Unstaged)
allowed-tools: Bash(git diff:*), Bash(git status:*)
---

# 程式碼審查指令

請針對以下程式碼變更進行**嚴格且客觀的技術審查**，請直接指出問題並提供具體建議，無需客套。

## 評審標準

1. **可讀性與規範**：命名是否精確？邏輯是否易於理解？是否符合該語言的 idiomatic 寫法？
2. **安全性**：是否存在注入攻擊、資料外洩或錯誤處理不當的風險？
3. **效能與資源**：是否有不必要的運算、記憶體洩漏或 N+1 查詢問題？
4. **程式碼異味 (Code Smells)**：偵測重複邏輯、過度複雜的判斷式或過長的函式。

## 變更內容

以下是 `git status` 與 `git diff HEAD` 的結果：

檔案狀態：
!`git status -s`

詳細變更：
!`git diff HEAD`
