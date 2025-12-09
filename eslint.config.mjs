import { fixupConfigRules } from '@eslint/compat'
import js from '@eslint/js'
import nextConfig from 'eslint-config-next'
import prettierConfig from 'eslint-config-prettier'
import prettier from 'eslint-plugin-prettier'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/** @type {import('eslint').Linter.Config[]} */
const config = [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'dist/**',
      'next-env.d.ts',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      '.lintstagedrc.js',
      '*.config.js',
      '*.config.mjs',
    ],
  },
  // 基礎 JavaScript 推薦配置（適用於所有檔案）
  js.configs.recommended,
  // Prettier 配置（適用於所有檔案）
  ...fixupConfigRules(prettierConfig),
  // 通用規則（適用於所有 TypeScript/JavaScript 檔案）
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      prettier,
      'simple-import-sort': simpleImportSort,
    },
    languageOptions: {
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    rules: {
      'prettier/prettier': 'error',
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
  // Next.js 前端應用配置（僅適用於 apps/frontend）
  // 先展開 Next.js 配置陣列
  ...fixupConfigRules(nextConfig).map(config => ({
    ...config,
    files: ['apps/frontend/**/*.{js,jsx,ts,tsx}'],
  })),
  // 然後覆蓋/新增 Next.js 特定的規則
  {
    files: ['apps/frontend/**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        React: 'readonly',
      },
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // 禁用 Next.js pages 目錄檢查（使用 App Router）
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
  // NestJS 後端服務配置（適用於所有後端服務）
  ...tseslint.configs.recommended.map(config => ({
    ...config,
    files: [
      'apps/api-gateway/**/*.ts',
      'apps/auth-service/**/*.ts',
      'apps/shop-service/**/*.ts',
    ],
  })),
  {
    files: [
      'apps/api-gateway/**/*.{js,ts}',
      'apps/auth-service/**/*.{js,ts}',
      'apps/shop-service/**/*.{js,ts}',
    ],
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
    languageOptions: {
      globals: {
        ...globals.node,
      },
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: [
          './apps/api-gateway/tsconfig.json',
          './apps/auth-service/tsconfig.json',
          './apps/shop-service/tsconfig.json',
        ],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // 允許使用 any（NestJS 常見模式）
      '@typescript-eslint/no-explicit-any': 'warn',
      // 允許未使用的變數（如果以 _ 開頭）
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
  // 為 dist 目錄的檔案添加特殊配置（不使用 project 選項）
  {
    files: ['**/dist/**/*.{js,ts}'],
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
    languageOptions: {
      globals: {
        ...globals.node,
      },
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        // 不使用 project 選項，避免 TypeScript 配置錯誤
      },
    },
    rules: {
      // 對編譯產物使用較寬鬆的規則
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'no-unused-vars': 'off',
    },
  },
]

export default config
