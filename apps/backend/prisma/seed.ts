// prisma/seed.ts - 種子資料
// 執行方式：npx prisma db seed

import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import pg from 'pg'

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

// ============ 商品資料（從 Firebase 匯出）============
const productsData = [
  {
    title: '黑龍袍',
    content: '防禦力：+52\n敏捷：+3\n可使用卷軸次數：10',
    description: '物品分類：套服\n適用職業：劍士\n等級需求：30\n力量需求：100',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/305jgPLZbprM0UxzfWtG.png',
    category: '最新商品',
    unit: '個',
    originPrice: 4900,
    price: 4400,
    isEnabled: true,
  },
  {
    title: '楓葉射日之弓',
    content:
      '攻擊力：+78\n移動速度：+10\nMaxHP：+100\n擊退機率：48%\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：弓\n適用職業：弓箭手\n等級需求：64',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/3ujqP1AGb5xq1foVnzkL.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 30000,
    price: 27000,
    isEnabled: true,
  },
  {
    title: 'Last不速之客弓',
    content:
      '攻擊力：+99\n敏捷：+1\n移動速度：+11\n擊退機率：69%\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：弓\n適用職業：弓箭手\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/4hKVdI5DwNGB2HgNBxQj.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: 'Last不速之客短劍',
    content:
      '攻擊力：+97\n敏捷：+1\n幸運：+1\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：短劍\n適用職業：盜賊\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/7b5RbYaOsbNAK4hRMWHK.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: 'Last不速之客短杖',
    content:
      '攻擊力：+74\n魔法攻擊力：+120\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：短杖\n適用職業：法師\n等級需求：105',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/89zy4LqudnuVWZ328XNk.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: '楓葉神弓',
    content:
      '攻擊力：+48\n移動速度：+7\n擊退機率：36%\n攻擊速度 : 快(5)\n可使用卷軸次數：7',
    description: '物品分類：弓\n適用職業：弓箭手\n等級需求：35',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/8aDz0QoLEkYUq1nPAqqX.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 6700,
    price: 6000,
    isEnabled: true,
  },
  {
    title: '工地手套',
    content: '防禦力：+2\n可使用卷軸次數：5',
    description: '物品分類：手套\n適用職業：全職業\n等級需求：10',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/AKjdp3K93J54sx64ylEw.png',
    category: '熱銷商品',
    unit: '個',
    originPrice: 400,
    price: 360,
    isEnabled: true,
  },
  {
    title: '藍色桑那服',
    content: '防禦力：+30\n迴避率：+10\n可使用卷軸次數：10',
    description:
      '在桑那房穿這件衣服，可以增快恢復1.5倍。\n物品分類：套服\n適用職業：全職業\n等級需求：30',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/D3O9GzAbayfiAYCFocYb.png',
    category: '最新商品',
    unit: '個',
    originPrice: 2300,
    price: 2100,
    isEnabled: true,
  },
  {
    title: '楓葉之杖',
    content:
      '攻擊力：+35\n魔法攻擊力：+48\nMaxHP：+100\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：長杖\n適用職業：法師\n等級需求：35',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/DEpzgEVBwUGOmDKwx4wM.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 4900,
    price: 4400,
    isEnabled: true,
  },
  {
    title: '椎茸',
    content:
      '攻擊力：+66\n魔法攻擊力：+108\n智力：+4\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：長杖\n適用職業：法師\n等級需求：92',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/M6EMAVxb4ed8hamQNqW1.png',
    category: '最新商品',
    unit: '個',
    originPrice: 1600,
    price: 1440,
    isEnabled: true,
  },
  {
    title: '佛羅利刃',
    content: '攻擊力：+97\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：槍\n適用職業：劍士\n等級需求：90\n力量需求：280',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/RGbzkte44rZGjluy6RoM.png',
    category: '熱銷商品',
    unit: '個',
    originPrice: 40000,
    price: 36000,
    isEnabled: true,
  },
  {
    title: '毒之菇',
    content:
      '攻擊力：+30\n魔法攻擊力：+45\nMaxHP：+50\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：長杖\n適用職業：法師\n等級需求：30',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/RLXAyQgGst9wY7R0vXG9.png',
    category: '最新商品',
    unit: '個',
    originPrice: 200,
    price: 180,
    isEnabled: true,
  },
  {
    title: '楓葉之心',
    content:
      '攻擊力：+3\n防禦力：+3\n魔法攻擊力：+3\n魔法防禦力：+3\n可使用卷軸次數：3',
    description:
      '為人們帶來幸運與希望的楓葉之心。\n物品分類：墜飾\n適用職業：全職業\n等級需求：10',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/Rx9q2ZvA8yPtXVj6cZuX.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 2300,
    price: 2100,
    isEnabled: true,
  },
  {
    title: '楓葉戰斧',
    content:
      '攻擊力：+68\n力量：+3\n命中率：+30\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：雙手斧\n適用職業：劍士\n等級需求：43',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/S2QuoB3NUNKQbXx7uesv.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 12000,
    price: 10800,
    isEnabled: true,
  },
  {
    title: 'Last不速之客長杖',
    content:
      '攻擊力：+78\n魔法攻擊力：+123\n智力：+1\nMaxMP：+70\n攻擊速度 : 慢\n可使用卷軸次數：7',
    description: '物品分類：長杖\n適用職業：法師\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/U9qtlthUQTUg9nWojd6d.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: '楓葉手套',
    content: '防禦力：+10\n可使用卷軸次數：5',
    description: '物品分類：手套\n適用職業：全職業\n等級需求：13',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/V1U1TML2MtPGhbGYqVsu.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 200,
    price: 180,
    isEnabled: true,
  },
  {
    title: '真‧楓葉頭盔',
    content:
      '防禦力：+35\n魔法防禦力：+50\n力量：+2\n敏捷：+2\n智力：+2\n幸運：+2\nMaxHP：+12\nMaxMP：+12\n可使用卷軸次數：7',
    description: '物品分類：帽子\n適用職業：全職業\n等級需求：30',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/VliF9qzp6fdCZrfivUpi.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 6700,
    price: 6000,
    isEnabled: true,
  },
  {
    title: '楓葉封印短杖',
    content:
      '攻擊力：+42\n魔法攻擊力：+66\nMaxHP：+50\nMaxMP：+50\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：短杖\n適用職業：法師\n等級需求：50',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/YyclXhzBpFHEYNQlLcIT.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 210000,
    price: 189000,
    isEnabled: true,
  },
  {
    title: '傳說楓葉耳環',
    content:
      '防禦力：+12\n魔法防禦力：+12\n力量：+1\n敏捷：+1\n智力：+1\n幸運：+1\n迴避率：+10\n命中率：+10\nMaxHP：+20\nMaxMP：+20\n可使用卷軸次數：5',
    description: '物品分類：耳環\n適用職業：全職業\n等級需求：30',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/ZDQEJXKj85eIBTh1CyzD.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 6700,
    price: 6000,
    isEnabled: true,
  },
  {
    title: '鍋蓋',
    content: '防禦力：+10\n可使用卷軸次數：7',
    description: '物品分類：盾牌\n適用職業：全職業\n等級需求：10',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/Zv8BpGaIHGFFT1ZmHWps.png',
    category: '熱銷商品',
    unit: '個',
    originPrice: 400,
    price: 360,
    isEnabled: true,
  },
  {
    title: '楓葉墜飾',
    content:
      '防禦力：+30\n魔法防禦力：+30\n力量：+1\n敏捷：+1\n智力：+1\n幸運：+1\n可使用卷軸次數：3',
    description: '物品分類：墜飾\n適用職業：全職業\n等級需求：77',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/a4gqSv8wOaTjzKy72gmX.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 10000,
    price: 9000,
    isEnabled: true,
  },
  {
    title: 'Last不速之客弩',
    content:
      '攻擊力：+102\n敏捷：+1\n移動速度：+11\n擊退機率：65%\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：弩\n適用職業：弓箭手\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/aba18DoqnBoif67DZQnN.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: '楓葉之盾',
    content: '防禦力：+10\n魔法防禦力：+10\n迴避率：+1\n可使用卷軸次數：10',
    description: '物品分類：盾牌\n適用職業：全職業\n等級需求：20',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/cte0T5zpdMRRC3xw5tqF.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 2300,
    price: 2100,
    isEnabled: true,
  },
  {
    title: 'Last不速之客拳套',
    content:
      '攻擊力：+49\n幸運：+6\n迴避率：+6\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：拳套\n適用職業：盜賊\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/fgGxzye9O8xZHOuWYNmq.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: '楓葉法杖',
    content:
      '攻擊力：+39\n魔法攻擊力：+58\nMaxHP：+100\nMaxMP：+50\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：長杖\n適用職業：法師\n等級需求：43',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/gkWIN8FlTzI1srIgsvN5.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 10000,
    price: 9000,
    isEnabled: true,
  },
  {
    title: '青龍偃月刀',
    content:
      '攻擊力：+71\n力量：+2\n敏捷：+2\n命中率：+30\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description:
      '物品分類：矛\n適用職業：全職業\n等級需求：48\n力量需求：4\n敏捷需求：4\n智力需求：4\n幸運需求：4',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/hJyumfSFsfUaj17TuZfr.png',
    category: '最新商品',
    unit: '個',
    originPrice: 17000,
    price: 15300,
    isEnabled: true,
  },
  {
    title: 'Last不速之客雙手斧',
    content: '攻擊力：+105\n攻擊速度 : 慢\n可使用卷軸次數：7',
    description: '物品分類：雙手斧\n適用職業：劍士\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/l4DcuAz1AtkgLKtIb4nh.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: '紅色鞭子',
    content: '攻擊力：+48\n移動速度：+15\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：單手劍\n適用職業：全職業\n等級需求：35',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/lrpJ7Q0ooMHQLWyp4lMg.png',
    category: '最新商品',
    unit: '個',
    originPrice: 1000,
    price: 900,
    isEnabled: true,
  },
  {
    title: '丈八蛇矛',
    content: '攻擊力：+72\n攻擊速度 : 普通\n可使用卷軸次數：7',
    description: '物品分類：槍\n適用職業：劍士\n等級需求：50\n力量需求：160',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/nGaukUI48F94H6l3pyBU.png',
    category: '熱銷商品',
    unit: '個',
    originPrice: 17000,
    price: 14400,
    isEnabled: true,
  },
  {
    title: 'Last不速之客槍',
    content: '攻擊力：+105\n攻擊速度 : 慢(7)\n可使用卷軸次數：7',
    description: '物品分類：槍\n適用職業：劍士\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/pQAvEjY693SgGUvyqrqc.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: 'Last不速之客火槍',
    content:
      '攻擊力：+77\n敏捷：+1\n命中率：+1\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：火槍\n適用職業：海盜\n等級需求：107',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/pTXLjpoIran1oH488z85.png',
    category: '不速之客',
    unit: '個',
    originPrice: 44000,
    price: 39600,
    isEnabled: true,
  },
  {
    title: '楓葉之弓',
    content:
      '攻擊力：+58\n移動速度：+7\n擊退機率：40%\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：弓\n適用職業：弓箭手\n等級需求：43',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/q9YwaYNumGwfw5uyRlRY.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 6700,
    price: 6000,
    isEnabled: true,
  },
  {
    title: '紅色楓葉頭帶',
    content: '力量：+2\n敏捷：+2\n智力：+2\n幸運：+2\n可使用卷軸次數：7',
    description: '物品分類：帽子\n適用職業：全職業',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/qYeJDqeNBcDFYNSR1BdL.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 200,
    price: 180,
    isEnabled: true,
  },
  {
    title: '楓葉修羅短刃',
    content:
      '攻擊力：+77\n力量：+2\n迴避率：+20\n命中率：+15\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：短劍\n適用職業：盜賊\n等級需求：64',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/qenIH1PyEFwCIChS8QnA.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 30000,
    price: 27000,
    isEnabled: true,
  },
  {
    title: '傳說楓葉紀念帽子',
    content:
      '防禦力：+25\n魔法防禦力：+25\n力量：+1\n敏捷：+1\n智力：+1\n幸運：+1\n迴避率：+10\n命中率：+10\nMaxHP：+30\nMaxMP：+30\n可使用卷軸次數：7',
    description: '物品分類：帽子\n適用職業：全職業\n等級需求：30',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/r4kf2dx2VcziCnJw4sHT.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 6700,
    price: 6000,
    isEnabled: true,
  },
  {
    title: '楓葉披風',
    content: '防禦力：+5\n魔法防禦力：+8\n可使用卷軸次數：5',
    description: '物品分類：披風\n適用職業：全職業\n等級需求：20',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/rN7lhqts56COMEOBdJ4g.png',
    category: '楓葉防具',
    unit: '個',
    originPrice: 6700,
    price: 6000,
    isEnabled: true,
  },
  {
    title: '太極扇',
    content:
      '攻擊力：+50\n迴避率：+5\n命中率：+5\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：短劍\n適用職業：全職業\n等級需求：35',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/rNBvTbsL5U5N4VgoPa7q.png',
    category: '熱銷商品',
    unit: '個',
    originPrice: 5500,
    price: 4950,
    isEnabled: true,
  },
  {
    title: '楓葉短刀',
    content:
      '攻擊力：+58\n迴避率：+15\n命中率：+10\n攻擊速度 : 快\n可使用卷軸次數：7',
    description: '物品分類：短劍\n適用職業：盜賊\n等級需求：43',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/vkpoOfFavY2vjK4ArAxS.png',
    category: '楓葉武器',
    unit: '個',
    originPrice: 9100,
    price: 8190,
    isEnabled: true,
  },
  {
    title: '木製長杖',
    content: '攻擊力：+20\n魔法攻擊力：+25\n攻擊速度 : 慢\n可使用卷軸次數：7',
    description: '物品分類：長杖\n適用職業：法師\n等級需求：10\n智力需求：32',
    imageUrl:
      'https://maplestory-shop.vercel.app/images/products/xQSTfhslr2YGcUyN8Yg7.png',
    category: '熱銷商品',
    unit: '個',
    originPrice: 300,
    price: 270,
    isEnabled: true,
  },
]

// ============ 優惠券資料 ============
const couponsData = [
  {
    code: 'WELCOME10',
    title: '新會員優惠',
    percent: 90, // 9 折
    dueDate: new Date('2026-12-31'),
    isEnabled: true,
  },
  {
    code: 'MAPLE20',
    title: '楓葉季特惠',
    percent: 80, // 8 折
    dueDate: new Date('2026-06-30'),
    isEnabled: true,
  },
  {
    code: 'VIP30',
    title: 'VIP 專屬折扣',
    percent: 70, // 7 折
    dueDate: new Date('2026-12-31'),
    isEnabled: true,
  },
]

// ============ 主程式 ============
async function main() {
  console.log('🌱 開始 Seed 資料...')

  // 清空現有資料
  console.log('🗑️  清空現有資料...')
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.cart.deleteMany()
  await prisma.coupon.deleteMany()
  await prisma.product.deleteMany()
  await prisma.user.deleteMany()

  // 建立管理員帳號（模擬 Google OAuth 用戶）
  console.log('👤 建立管理員帳號...')
  const admin = await prisma.user.create({
    data: {
      email: 'castle2668@gmail.com',
      googleId: 'seed-admin-google-id',
      name: 'Admin',
      role: 'ADMIN',
    },
  })
  console.log(`   ✅ 管理員: ${admin.email}`)

  // 建立測試使用者（模擬 Google OAuth 用戶）
  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      googleId: 'seed-user-google-id',
      name: '測試使用者',
      role: 'USER',
    },
  })
  console.log(`   ✅ 測試使用者: ${user.email}`)

  // 建立商品
  console.log('📦 建立商品...')
  for (const product of productsData) {
    await prisma.product.create({ data: product })
  }
  console.log(`   ✅ 已建立 ${productsData.length} 個商品`)

  // 建立優惠券
  console.log('🎫 建立優惠券...')
  for (const coupon of couponsData) {
    await prisma.coupon.create({ data: coupon })
  }
  console.log(`   ✅ 已建立 ${couponsData.length} 張優惠券`)

  console.log('')
  console.log('🎉 Seed 完成！')
  console.log('')
  console.log('📋 測試帳號 (使用 Google OAuth 登入):')
  console.log('   管理員: castle2668@gmail.com')
  console.log('   一般使用者: 任何 Google 帳號')
}

main()
  .catch(e => {
    console.error('❌ Seed 失敗:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
