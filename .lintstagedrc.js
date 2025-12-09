module.exports = {
  // 排除 dist 目錄和編譯產物
  '**/*.{js,jsx,ts,tsx}': filenames => {
    // 過濾掉 dist 目錄下的檔案和配置檔案
    const filtered = filenames.filter(
      filename =>
        !filename.includes('/dist/') &&
        !filename.includes('\\dist\\') &&
        !filename.includes('.lintstagedrc.js') &&
        !filename.includes('.eslintrc') &&
        !filename.endsWith('.config.js') &&
        !filename.endsWith('.config.mjs')
    )
    if (filtered.length === 0) {
      return []
    }
    // 返回命令，lint-staged 會自動將檔案名附加到命令後面
    // 但由於我們已經過濾了檔案，需要手動構建命令
    const files = filtered.join(' ')
    return [`eslint --fix ${files}`, `prettier --write ${files}`]
  },
  '**/*.{json,css,scss,md}': filenames => {
    // 過濾掉 dist 目錄下的檔案
    const filtered = filenames.filter(
      filename => !filename.includes('/dist/') && !filename.includes('\\dist\\')
    )
    if (filtered.length === 0) {
      return []
    }
    const files = filtered.join(' ')
    return `prettier --write ${files}`
  },
}
