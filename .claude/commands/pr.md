---
description: 'Generate PR title and description from commit messages'
allowed-tools: ['bash', 'computer']
---

# Generate PR Title and Description

!git log --oneline dev..HEAD

!git log --format="%h %s%n%n%b%n---" dev..HEAD

!git diff dev..HEAD --name-only

!git rev-parse --abbrev-ref HEAD

Help me generate a PR title and description based on commits that are in the current branch but not in dev branch.

**IMPORTANT: Generate content in English and format according to the PR template below. Do not include any Claude Code attribution or metadata.**

## PR Template Format

### Title Format

Brief, descriptive title summarizing the main feature/change

### Description Format

背景描述 (Why)

<!-- 描述此 PR 的背景，為什麼需要這個 PR? 它解決了什麼問題? -->

實作方法 (How)

<!-- 描述實作方法和所做的架構決策。 -->

實際變更（做了什麼）

<!-- 強調此合併請求中實作的主要變更。具體說明您更改了什麼以及為什麼。 -->

- 功能/變更 1
- 功能/變更 2

截圖或錄影參考

<!-- 如適用，添加設計參考（連結）、截圖或螢幕錄製 -->

測試驗證

<!-- 列出已驗證的測試案例。包括極端案例。 -->

- [x] 測試場景 1
- [x] 測試場景 2
- [x] 測試場景 3

<!-- 為審核者添加任何其他測試註釋 -->

補充說明

<!-- 任何對 PR 審核者有幫助的資訊（例如：已知限制、未來待辦事項） -->

相關連結

<!-- 跟 PR 相關的連結 -->

## Requirements

1. Analyze the commit messages between current branch and dev branch
2. Analyze the file changes between current branch and dev branch
3. Generate an appropriate PR title
4. Fill in the PR description template with relevant information in English
5. Focus on the main changes and their business value
6. Include specific testing scenarios based on the changes
7. Provide the output in markdown format ready to copy
8. Do NOT include any attribution or metadata

## Output Format

Provide the PR title and description in clean markdown format, ready to copy into your PR system.

給我 markdown 格式
