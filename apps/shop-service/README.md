# Shop Service

商店服務，使用 NestJS Microservices 架構。

## 功能

- **商品管理** (Products)
  - 取得商品列表（分頁）
  - 取得所有商品
  - 取得單一商品
  - 建立商品
  - 更新商品
  - 刪除商品

- **訂單管理** (Orders)
  - 取得訂單列表
  - 取得單一訂單
  - 建立訂單
  - 更新訂單狀態

- **購物車管理** (Cart)
  - 取得購物車
  - 加入購物車
  - 更新購物車項目
  - 刪除購物車項目
  - 清空購物車

- **優惠券管理** (Coupons)
  - 取得優惠券列表
  - 取得單一優惠券
  - 建立優惠券
  - 更新優惠券
  - 刪除優惠券
  - 使用優惠券

## 啟動服務

```bash
# 安裝依賴
pnpm install

# 開發模式
pnpm dev

# 建置
pnpm build

# 生產模式
pnpm start
```

服務會在 TCP 模式下啟動，預設端口為 `3003`。

## 環境變數

- `SHOP_SERVICE_PORT`: Shop Service TCP 端口（預設: `3003`）

## Message Patterns

### Products

- `products.findAll` - 取得商品列表（分頁）
- `products.findAllProducts` - 取得所有商品
- `products.findOne` - 取得單一商品
- `products.create` - 建立商品
- `products.update` - 更新商品
- `products.remove` - 刪除商品

### Orders

- `orders.findAll` - 取得訂單列表
- `orders.findOne` - 取得單一訂單
- `orders.create` - 建立訂單
- `orders.update` - 更新訂單

### Cart

- `cart.get` - 取得購物車
- `cart.add` - 加入購物車
- `cart.update` - 更新購物車項目
- `cart.remove` - 刪除購物車項目
- `cart.clear` - 清空購物車

### Coupons

- `coupons.findAll` - 取得優惠券列表
- `coupons.findOne` - 取得單一優惠券
- `coupons.create` - 建立優惠券
- `coupons.update` - 更新優惠券
- `coupons.remove` - 刪除優惠券
- `coupons.apply` - 使用優惠券
