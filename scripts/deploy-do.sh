#!/bin/bash

# Digital Ocean 部署腳本
# 使用此腳本可以快速部署到 Digital Ocean App Platform

set -e

echo "🚀 開始部署到 Digital Ocean App Platform..."

# 檢查是否安裝了 doctl
if ! command -v doctl &> /dev/null; then
    echo "❌ 未安裝 doctl CLI"
    echo "請先安裝: brew install doctl"
    exit 1
fi

# 檢查是否已登入
if ! doctl auth list &> /dev/null; then
    echo "❌ 尚未登入 Digital Ocean"
    echo "請先執行: doctl auth init"
    exit 1
fi

# 檢查配置檔案是否存在
if [ ! -f ".do/app.yaml" ]; then
    echo "❌ 找不到 .do/app.yaml 配置檔案"
    exit 1
fi

# 詢問是否要建立新應用程式或更新現有應用程式
read -p "要建立新應用程式 (n) 還是更新現有應用程式 (u)? [n/u]: " action

if [ "$action" = "u" ]; then
    # 列出現有應用程式
    echo "📋 現有應用程式列表:"
    doctl apps list

    read -p "請輸入應用程式 ID: " app_id

    echo "🔄 更新應用程式 $app_id..."
    doctl apps update "$app_id" --spec .do/app.yaml

    echo "✅ 應用程式已更新！"
    echo "📊 查看狀態: doctl apps get $app_id"
else
    echo "🆕 建立新應用程式..."
    doctl apps create --spec .do/app.yaml

    echo "✅ 應用程式已建立！"
    echo "📊 查看應用程式列表: doctl apps list"
fi

echo "🎉 部署完成！"

