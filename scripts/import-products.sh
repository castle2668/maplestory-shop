#!/bin/bash

# 導入商品資料腳本
# 使用方法：./scripts/import-products.sh [--force]

set -e

FORCE=false
if [ "$1" == "--force" ]; then
  FORCE=true
fi

echo "📦 開始導入商品資料..."

if [ "$FORCE" == true ]; then
  echo "⚠️  強制模式：將清空現有商品資料"
  docker compose --profile dev exec -T postgres psql -U postgres -d maplestory_shop <<EOF
TRUNCATE TABLE products CASCADE;
EOF
fi

# 導入資料
echo "📥 正在導入商品資料..."
docker compose --profile dev exec -T postgres psql -U postgres -d maplestory_shop < import-products.sql

# 檢查結果
COUNT=$(docker compose --profile dev exec -T postgres psql -U postgres -d maplestory_shop -t -c "SELECT COUNT(*) FROM products;")
echo "✅ 導入完成！目前資料庫中有 $COUNT 筆商品資料"

