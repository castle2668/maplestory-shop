# Release Management SOP

> 本文件定義 MapleStory Shop 的版本發佈流程與規範。

## 版本策略

採用 **Semantic Versioning (SemVer)**，格式為 `MAJOR.MINOR.PATCH`：

| Commit Type       | 版本變動 | 範例             |
| ----------------- | -------- | ---------------- |
| `fix:`            | PATCH    | `1.2.0 → 1.2.1` |
| `feat:`           | MINOR    | `1.2.1 → 1.3.0` |
| `BREAKING CHANGE` | MAJOR    | `1.3.0 → 2.0.0` |

版本號由 [release-please](https://github.com/googleapis/release-please) 根據 Conventional Commits 自動推算，無需手動管理。

## 分支策略

```
feature/* ──→ dev (開發/測試) ──→ main (Production)
hotfix/*  ──────────────────────→ main
```

| 分支       | 用途           | 部署環境              |
| ---------- | -------------- | --------------------- |
| `main`     | Production     | Vercel + Render + Neon |
| `dev`      | 開發整合與測試 | —                     |
| `feature/*`| 功能開發       | —                     |
| `hotfix/*` | 緊急修復       | —                     |

## 開發流程

### 1. 功能開發

```bash
# 從 dev 建立 feature branch
git checkout dev
git pull origin dev
git checkout -b feat/add-wishlist

# 開發完成後推送並建立 PR → dev
git push -u origin feat/add-wishlist
gh pr create --base dev --title "Feat(Module): Add wishlist feature"
```

- PR 必須通過 CI（Lint + Typecheck + Test）
- 合併後刪除 feature branch

### 2. 發佈至 Production

當 `dev` 累積足夠的變更且測試完畢，準備發佈：

```bash
# 方式一：手動建立 Release PR
gh pr create --base main --head dev --title "Release: dev → main"

# 方式二：透過 GitHub Actions 手動觸發
# 前往 Actions → Create Release PR → Run workflow
```

合併 `dev → main` 後，**release-please** 會自動：

1. 根據 Conventional Commits 計算新版本號
2. 建立一個 Release PR（包含版本號更新 + CHANGELOG）
3. 合併該 Release PR 後，自動建立 GitHub Release + Git Tag

### 3. 緊急修復 (Hotfix)

```bash
# 從 main 建立 hotfix branch
git checkout main
git pull origin main
git checkout -b hotfix/fix-payment-crash

# 修復後推送並建立 PR → main
git push -u origin hotfix/fix-payment-crash
gh pr create --base main --title "Fix(Module): Fix payment crash on checkout"
```

合併後：

1. release-please 會自動處理版本更新（PATCH bump）
2. **必須將 main 回合併至 dev**，確保分支同步：

```bash
git checkout dev
git pull origin dev
git merge origin/main
git push origin dev
```

## 自動化流程

### CI Pipeline（所有分支）

每次 push 或 PR 自動執行：

- Lint（ESLint）
- Typecheck（TypeScript）
- Test + Coverage（Vitest / Jest）
- Coverage Badge 更新（僅 main）

### Release Pipeline（僅 main）

```
merge to main
    │
    ▼
release-please 偵測新 commits
    │
    ▼
建立/更新 Release PR
（含 CHANGELOG + 版本號更新）
    │
    ▼
合併 Release PR
    │
    ▼
自動建立 GitHub Release + Git Tag
    │
    ▼
Vercel / Render 自動部署
```

## Release Checklist

發佈前確認：

- [ ] 所有目標功能的 PR 已合併至 `dev`
- [ ] CI 全部通過（Lint + Typecheck + Test）
- [ ] 在 dev 環境完成基本功能驗證
- [ ] 建立 `dev → main` 的 PR 並完成 review
- [ ] 合併後確認 release-please 建立了 Release PR
- [ ] 檢查 CHANGELOG 內容是否正確
- [ ] 合併 Release PR
- [ ] 確認 GitHub Release 已建立
- [ ] 確認 Production 部署成功（Vercel + Render）
- [ ] 將 `main` 回合併至 `dev`

## 相關設定檔

| 檔案                             | 用途                          |
| -------------------------------- | ----------------------------- |
| `release-please-config.json`     | release-please 設定           |
| `.release-please-manifest.json`  | 目前版本號追蹤                |
| `.github/workflows/release.yml`  | Release 自動化 workflow       |
| `.github/workflows/ci.yml`       | CI Pipeline                   |
