# Changelog

## [1.1.8](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.7...maplestory-shop-v1.1.8) (2026-12-16)


### Bug Fixes

* **Views:** Handle floating promises flagged by SonarCloud ([0dcecdc](https://github.com/castle2668/maplestory-shop/commit/0dcecdc882cab0669be684a77b783e23f7f75bbe))

## [1.1.7](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.6...maplestory-shop-v1.1.7) (2026-12-16)


### Bug Fixes

* **Vendor:** Override glob and minimatch to patched versions ([891279d](https://github.com/castle2668/maplestory-shop/commit/891279da4c21a4678041ab047b42df9e903be057))

## [1.1.6](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.5...maplestory-shop-v1.1.6) (2026-12-16)


### Bug Fixes

* **Infra:** Run Prisma migrations over a direct connection on Neon ([c9937fb](https://github.com/castle2668/maplestory-shop/commit/c9937fb3a1a17de3b3ae17aab097bbdababe7aea))

## [1.1.5](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.4...maplestory-shop-v1.1.5) (2026-12-16)


### Bug Fixes

* **Infra:** Run pnpm through corepack without enabling shims on Render ([4e70dd1](https://github.com/castle2668/maplestory-shop/commit/4e70dd1d2752334ed9832263f8675ff77a28677b))
* **Vendor:** Upgrade dependencies to patch security vulnerabilities ([0e8ed8e](https://github.com/castle2668/maplestory-shop/commit/0e8ed8e0aaa30d9ecc975ed05fa8d67a61585db1))
* **Views:** Satisfy new react-hooks lint rules in admin pages ([00d503f](https://github.com/castle2668/maplestory-shop/commit/00d503f6340f39fa17e4bdcc02691324d818aadf))

## [1.1.4](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.3...maplestory-shop-v1.1.4) (2026-06-24)


### Bug Fixes

* **Vendor:** Patch dependency vulnerabilities via pnpm overrides ([ed87c0f](https://github.com/castle2668/maplestory-shop/commit/ed87c0f3f07ec31fc5f80433bf182db84337609e))

## [1.1.3](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.2...maplestory-shop-v1.1.3) (2026-06-24)


### Bug Fixes

* **Infra:** Guard frontend prepare script against missing husky ([409ba8a](https://github.com/castle2668/maplestory-shop/commit/409ba8a39701be60a0e34e186c13e8e2037563b7))
* **Infra:** Install devDependencies during Render build ([e1fa85f](https://github.com/castle2668/maplestory-shop/commit/e1fa85fc6de1871b39a7e6c4901aa978c997678d))
* **Infra:** Prevent husky failure on production install ([beee0e1](https://github.com/castle2668/maplestory-shop/commit/beee0e104dd2ffed065c3fa0ff89a44fa7637838))
* **Module:** Correct backend build output path ([a4fb24f](https://github.com/castle2668/maplestory-shop/commit/a4fb24fc43befd0a92a7387f25b106d17b5a8b6f))

## [1.1.2](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.1...maplestory-shop-v1.1.2) (2026-03-26)


### Reverts

* **Module:** Revert seed.ts top-level await due to CJS constraint ([c6eeac8](https://github.com/castle2668/maplestory-shop/commit/c6eeac887dfdc923e5a60ac9079a1adfdd470ecb))

## [1.1.1](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.1.0...maplestory-shop-v1.1.1) (2026-03-26)


### Features

* **Infra:** Add structured logging with Pino and correlation ID ([c3c33ad](https://github.com/castle2668/maplestory-shop/commit/c3c33ad79f00bee68fa432b2d64d97bc577f6b75))
* **Module:** Add Stripe Checkout integration for payments ([d88ec40](https://github.com/castle2668/maplestory-shop/commit/d88ec401a519f1bc18933d41e1071a152e38a7a9))
* **Module:** Replace isPaid with OrderStatus enum and add cancel order ([6da9b36](https://github.com/castle2668/maplestory-shop/commit/6da9b36873c02da1b3d9887517ca3a9466bf0377))
* **Views:** Add category count badge and fix image sizing ([76a8c1b](https://github.com/castle2668/maplestory-shop/commit/76a8c1b80db44315df45ab896fd076a0d23ec3e3))
* **Views:** Add route-level error boundaries ([e449097](https://github.com/castle2668/maplestory-shop/commit/e44909761686048e846d85221b96b8f21465b0b0))


### Bug Fixes

* **Infra:** Add non-root user to backend Dockerfile ([1c98964](https://github.com/castle2668/maplestory-shop/commit/1c9896486bcf1f0eb4e8fb9030eaf3df9c59ba86))
* **Module:** Fix broken tests for coupon soft delete and order status ([1ea1309](https://github.com/castle2668/maplestory-shop/commit/1ea1309db53eec221f72a0378d3c242a0154ebc2))
* **Module:** Fix order status display and auth error handling ([09fe958](https://github.com/castle2668/maplestory-shop/commit/09fe958e66d232fd89abb9add08d90a4e7605ba4))
* **Module:** Fix TypeScript errors in frontend test mocks ([81b372a](https://github.com/castle2668/maplestory-shop/commit/81b372a00f320d71c603990dcac0d8363e31159f))
* **Views:** Add container padding and admin drawer user info ([d94b9d6](https://github.com/castle2668/maplestory-shop/commit/d94b9d6e6b9fe4649dc139311290108f68ec3f11))
* **Views:** Add hidden SheetTitle for screen reader accessibility ([ee85f37](https://github.com/castle2668/maplestory-shop/commit/ee85f3787852d26ffbcd008b42b811860e9fab4e))

## [1.1.0](https://github.com/castle2668/maplestory-shop/compare/maplestory-shop-v1.0.0...maplestory-shop-v1.1.0) (2026-03-18)


### Features

* add font-awesome kit script ([8dc513b](https://github.com/castle2668/maplestory-shop/commit/8dc513b112e37ba92bacd15e0065a6db16743b40))
* Add responsive meta tag ([c91fa75](https://github.com/castle2668/maplestory-shop/commit/c91fa75907bf0eb853a2ebd33b4cb15e91ea76dc))
* **API:** Add API versioning with URI prefix /v1 ([e17a8d4](https://github.com/castle2668/maplestory-shop/commit/e17a8d42bc55a9b0f79ae93a586e036f231aebd3))
* **API:** Add Auth module with JWT authentication ([31b8c36](https://github.com/castle2668/maplestory-shop/commit/31b8c36d7ca1d9e51f4ab0df6db8f8acbdaa11b3))
* **API:** Add Cart module with CRUD endpoints ([db264d8](https://github.com/castle2668/maplestory-shop/commit/db264d8a395db0321036b58a9db43dce0c2d96e3))
* **API:** Add Coupons module with validation endpoint ([c6b5807](https://github.com/castle2668/maplestory-shop/commit/c6b58071b9e57d2d71823e1959b34dfac6c3f767))
* **API:** Add Google OAuth endpoint for user authentication ([d64fc76](https://github.com/castle2668/maplestory-shop/commit/d64fc7601a6235bbc1073a9ed4d2a7fe24b80e3e))
* **API:** Add Orders module with checkout flow ([09695b3](https://github.com/castle2668/maplestory-shop/commit/09695b301f9232ab3bc671255a6e66bd5824b984))
* **API:** Add Products module with CRUD endpoints ([481158c](https://github.com/castle2668/maplestory-shop/commit/481158c9d28aeb917081a3dad7365ff20bbe51b6))
* **API:** Add Swagger API documentation ([e6bcf2c](https://github.com/castle2668/maplestory-shop/commit/e6bcf2c9289ae7b09f314a4d1c7a0450dce1c3c3))
* **API:** Add transaction to order creation ([0505bdc](https://github.com/castle2668/maplestory-shop/commit/0505bdc0ebfcbe99a1fa2196783797d9a4aab3ff))
* **API:** Enforce JWT_SECRET and implement httpOnly cookies ([f5d5ac6](https://github.com/castle2668/maplestory-shop/commit/f5d5ac671ce28031ab248a793f991d486537bfc8))
* **API:** Implement rate limiting for authentication endpoints ([e37003f](https://github.com/castle2668/maplestory-shop/commit/e37003f6029a5338996bd6b1c1bd3ad12aebc31f))
* **API:** Implement refresh token mechanism for authentication ([c84eabf](https://github.com/castle2668/maplestory-shop/commit/c84eabfdc6d2dc5dc35c1f705cce1a7116bf2241))
* **API:** Refactor authentication flow to use accessToken ([d288b3e](https://github.com/castle2668/maplestory-shop/commit/d288b3eaeb25ff5482e34f028bfd13804ee5fb30))
* **Config:** Add Firebase configuration example ([70ba923](https://github.com/castle2668/maplestory-shop/commit/70ba9235bdb0626e8777d4f3ed5158c6fe8b7d16))
* **Config:** Add Firebase configuration example ([fbb55d3](https://github.com/castle2668/maplestory-shop/commit/fbb55d3d194bfdc0d753da6684ea76b3e516b641))
* **Config:** Add Open Graph and Twitter Card metadata ([54ee498](https://github.com/castle2668/maplestory-shop/commit/54ee498990c11dbf66d93b2aa28d4b490d1e22cf))
* **Config:** Add project configuration files and guidelines ([1c3da20](https://github.com/castle2668/maplestory-shop/commit/1c3da202cc4a5f44d0652c2cbbbb7e1192fd8649))
* **Config:** Add SonarCloud integration for code quality ([af83136](https://github.com/castle2668/maplestory-shop/commit/af831361257cde44c0d9ad94656860dc26429e65))
* **Framework:** Integrate NextAuth with Google OAuth provider ([3d1063a](https://github.com/castle2668/maplestory-shop/commit/3d1063ae4f418a9bf3410a0dd6079a34c0bcd89a))
* **Function:** Add coupon seeding and update cart logic ([3138b7e](https://github.com/castle2668/maplestory-shop/commit/3138b7efcdf33ac69ce56c7c0c5f4577f6a50bcb))
* **Function:** Add dayjs for date handling in coupons and orders ([b35d926](https://github.com/castle2668/maplestory-shop/commit/b35d926fa874354622ea48cf0f60d609e3a99ad8))
* **Function:** Add LoadingOverlay component for loading state ([06c51c7](https://github.com/castle2668/maplestory-shop/commit/06c51c7d06e90f8efa22d87515b7adbca925b819))
* **Function:** Add update cart item quantity API ([831e788](https://github.com/castle2668/maplestory-shop/commit/831e78842a271ce586a8af78cb654c88083e1e38))
* **Function:** Enhance Firebase Admin SDK integration and middleware ([ab10b78](https://github.com/castle2668/maplestory-shop/commit/ab10b78bd66be6f23ee6590877fcf3b0fb052d8c))
* **Function:** Implement admin layout and authentication context ([0dc68d4](https://github.com/castle2668/maplestory-shop/commit/0dc68d4bf85250b47661b154ff3f6672edf3030b))
* **Function:** Replace CircularProgress with loading GIF ([be33faa](https://github.com/castle2668/maplestory-shop/commit/be33faafaf9c3c032935d88c6fd9343b971f8bc7))
* **Function:** Update authentication flow with Firebase ID Token ([6541a3e](https://github.com/castle2668/maplestory-shop/commit/6541a3e0d5d6803c939ce66f85d70b91601d6444))
* **Function:** Update LoadingOverlay to use animated GIF ([f276a1d](https://github.com/castle2668/maplestory-shop/commit/f276a1d7104e78afb6db73bd3f8b5a819dd21c76))
* **Infra:** Add exception filter, health check and graceful shutdown ([24e9394](https://github.com/castle2668/maplestory-shop/commit/24e9394d0db6718a5b7b5adce11b8cc7ee5fbc60))
* **Infra:** Add GitHub Actions CI workflow ([2f6b7d4](https://github.com/castle2668/maplestory-shop/commit/2f6b7d401a518c721713f3c35bd93d7bda43e0c9))
* **Infra:** Add helmet for security headers ([1dd0cd2](https://github.com/castle2668/maplestory-shop/commit/1dd0cd2e3904ae11b9e606c936deaf6b3a0e3344))
* **Infra:** Add Sentry error tracking to backend ([cb4f38f](https://github.com/castle2668/maplestory-shop/commit/cb4f38fd7b39d267f0d0d3838b88030168ecec13))
* **Infra:** Add Sentry error tracking to frontend ([30141f8](https://github.com/castle2668/maplestory-shop/commit/30141f8f153400cbc4c655ecbf8c9b5600d1586b))
* **Lang:** Add multi-language support to admin dashboard ([67c293b](https://github.com/castle2668/maplestory-shop/commit/67c293b295fce12939efa063467718a2b95e6c4d))
* **Lang:** Add multi-language support with i18next ([27b3eb7](https://github.com/castle2668/maplestory-shop/commit/27b3eb784fc437e9f041c2bed095ba97921b292e))
* **Lang:** Update i18n translations ([348dc0c](https://github.com/castle2668/maplestory-shop/commit/348dc0cee629caa92e06f9c5628f6dfaab5c158f))
* **Module:** Add MDX blog functionality ([6ed6dd5](https://github.com/castle2668/maplestory-shop/commit/6ed6dd5c395b7e067ce6b3faa4059cdea47b7a6f))
* **Project:** Add Firebase setup guide ([9575d84](https://github.com/castle2668/maplestory-shop/commit/9575d841be0dd6a31f4e3126b98cf0b2326d866e))
* update README file ([9b40902](https://github.com/castle2668/maplestory-shop/commit/9b40902b6137a7107a87b15da5a2b1c4dae9b2bc))
* update vue to 2.7.14 ([e2dcb60](https://github.com/castle2668/maplestory-shop/commit/e2dcb60e9bbd3bffb1c67f26ad8c723c7a269066))
* VeeValidate V2 to V3 Upgrade ([6cec9d5](https://github.com/castle2668/maplestory-shop/commit/6cec9d59bacfc6daa2f967a0c40762c9e7850587))
* **Views:** Add 404 not-found page ([1c8201a](https://github.com/castle2668/maplestory-shop/commit/1c8201a29ff5b53b15670e1208b7830713a0fc20))
* **Views:** Add blog link to navigation header ([e9717da](https://github.com/castle2668/maplestory-shop/commit/e9717da89a9c7eaa756ecd7f7382eab28209b6f0))
* **Views:** Add latest posts section to homepage ([71da3ad](https://github.com/castle2668/maplestory-shop/commit/71da3ad030d8070e672ae308f1e7f1b33ee99682))
* **Views:** Add product images to public folder ([4665f88](https://github.com/castle2668/maplestory-shop/commit/4665f880feadf26c57e65cad0664f28125fea52c))
* **Views:** Add shared Link component ([0f40d0a](https://github.com/castle2668/maplestory-shop/commit/0f40d0af7caa9ca4569bbe22b5668c979592155b))
* **Views:** Improve header with mobile drawer and i18n ([ba16e2c](https://github.com/castle2668/maplestory-shop/commit/ba16e2c6bfbadbc0409eeb77948b885e62d66968))
* **Views:** Migrate 3 forms to React Hook Form + Zod with Shadcn Form components ([f58bcdf](https://github.com/castle2668/maplestory-shop/commit/f58bcdfadd1ddeff9529794a51269c7a7c89af78))
* **Views:** Update UI components for authentication flow ([2837b9e](https://github.com/castle2668/maplestory-shop/commit/2837b9e5d732ca590ec1c8c991a797033dd2d98c))
* 加上 VSCode 工作區設定檔案 ([8f1c023](https://github.com/castle2668/maplestory-shop/commit/8f1c023afeb611bd7122043813b12eb18cc9dd73))
* 將結帳與登入頁納入 Layout 底下 ([69fd3ff](https://github.com/castle2668/maplestory-shop/commit/69fd3fff5af808f3e60868d4a039af6951bb0166))
* 所有產品頁面的畫面調整 ([657a68d](https://github.com/castle2668/maplestory-shop/commit/657a68d7e3b655186cc95af3ccfaec09a4085423))
* 更新套件版本 ([bdf5064](https://github.com/castle2668/maplestory-shop/commit/bdf5064d6f4f7ecf4c68a3e3a2f09b9b3555cf52))
* 產品詳細頁畫面修改 ([f2aa5b1](https://github.com/castle2668/maplestory-shop/commit/f2aa5b19e324babe9bd1531c6f0be97dce08446b))
* 產品詳細頁畫面修改 ([ebd59b3](https://github.com/castle2668/maplestory-shop/commit/ebd59b3d550da8db4ed53e85d16d077aad4d1536))
* 統一使用 Store 來管理讀取的狀態 ([7cdae0b](https://github.com/castle2668/maplestory-shop/commit/7cdae0b9de1b84bb64de18518394d5be2a74a5e0))
* 行動版畫面修正 ([f24dc24](https://github.com/castle2668/maplestory-shop/commit/f24dc24f10ece6f0ad60cc4dede83d23849bd952))
* 設定 ESLint ([356c389](https://github.com/castle2668/maplestory-shop/commit/356c38903c6ee07e351244934f7f8da41acfc898))
* 調整 SCSS 使用方式 ([23cd1ef](https://github.com/castle2668/maplestory-shop/commit/23cd1ef7a1151df00a29446145b8e6c81bfb6580))
* 購物車畫面修改 ([bc85eec](https://github.com/castle2668/maplestory-shop/commit/bc85eecdc87a491dd8d710fdbcb1b7c363319278))
* 購物車畫面調整 ([f8022f8](https://github.com/castle2668/maplestory-shop/commit/f8022f83c390c905ae35bc57894a55ae0a53207e))
* 針對首頁畫面的修改建議 ([7d5a866](https://github.com/castle2668/maplestory-shop/commit/7d5a866c627774b5cdb0f01fcb6cf90c32ef75d6))


### Bug Fixes

* -webkit-transform 修正 Safari position fixed 問題 ([712c815](https://github.com/castle2668/maplestory-shop/commit/712c8151ec948f551ad9d4b42c44bafe6e36bc3c))
* **API:** Add postinstall script for Prisma generate ([e9cb9c6](https://github.com/castle2668/maplestory-shop/commit/e9cb9c62524f37ddbdcb313645d556d6f7fcacf9))
* **API:** Propagate backend error status codes instead of hardcoding 500 ([69d2b2f](https://github.com/castle2668/maplestory-shop/commit/69d2b2fc6240ae22e9c9254ff3ee396baad2dca7))
* **API:** Run migration before start for production ([308d517](https://github.com/castle2668/maplestory-shop/commit/308d517ae77b4d3a3e0783b41ab30e177f8d598f))
* **API:** Update frontend cart and coupon API routes ([7853b05](https://github.com/castle2668/maplestory-shop/commit/7853b0502994122e0f03f6e1b944029f86b651e8))
* **API:** Use nest start instead of node dist/main ([34970fd](https://github.com/castle2668/maplestory-shop/commit/34970fd78e9229bb6c16ef5327935331cfe5cc3e))
* **API:** Verify Google ID token to prevent OAuth forgery ([a2fe120](https://github.com/castle2668/maplestory-shop/commit/a2fe1205b8cc05c43a20c80a5198e3b879197c12))
* **Config:** Add .env to gitignore and patch vulnerable dependencies ([057f9ba](https://github.com/castle2668/maplestory-shop/commit/057f9ba774cb8cf6982da8cfea015c0a14384072))
* **Config:** Fix AppController spec and update commit guidelines ([1fc5639](https://github.com/castle2668/maplestory-shop/commit/1fc563941d3dc9ce3a2ff31793998c06ef22abc4))
* **Config:** Fix ESLint error and clean up project config ([cd39285](https://github.com/castle2668/maplestory-shop/commit/cd392859281ff9eb7c8989bda54ecb2511ee46e1))
* **Config:** Patch qs vulnerability via pnpm overrides ([6644c7e](https://github.com/castle2668/maplestory-shop/commit/6644c7e1f8b36ffa586888c862d4ff3caaf1a57c))
* **Config:** Rename frontend package to avoid name collision with root ([b425ba4](https://github.com/castle2668/maplestory-shop/commit/b425ba4541b40d84c0731929b486e6fd617e4e3d))
* **Config:** Update SonarCloud action to v6.0.0 ([61c474c](https://github.com/castle2668/maplestory-shop/commit/61c474c08c07d77d1e6e7f493b3c72945d920574))
* **Config:** Use commit SHA for SonarCloud action ([93e0528](https://github.com/castle2668/maplestory-shop/commit/93e0528d9be84ea73cd1a46871bc5e6542290953))
* **Function:** Add unoptimized attribute to images in Footer component ([0e3c551](https://github.com/castle2668/maplestory-shop/commit/0e3c5515a70f4cae787a7022d5c26ed230eef771))
* **Function:** Fix cart update passing product ID instead of cart item ID ([21efff2](https://github.com/castle2668/maplestory-shop/commit/21efff29b8a8dd9da0d04fcd3ddb17b273311913))
* **Function:** Simplify email validation logic in CustomerOrderContent ([b11d966](https://github.com/castle2668/maplestory-shop/commit/b11d9660c1c15c99849daf4edae4bdfbab27ff7b))
* **Infra:** Align packageManager field with actual pnpm 8.9.0 ([6f0026c](https://github.com/castle2668/maplestory-shop/commit/6f0026cc390a5aa53d6e86b7d4a2a1f82f2e6a9d))
* **Infra:** Fix release-please-action SHA to valid v4 reference ([10bc175](https://github.com/castle2668/maplestory-shop/commit/10bc175c255aa4b11b930f4fa9a6c6ecb55486df))
* **Infra:** Fix SonarCloud workflow secrets access in conditional ([393203a](https://github.com/castle2668/maplestory-shop/commit/393203a587e9b9f178793bd7eac7bb928b3c209d))
* **Infra:** Load dotenv before Sentry init and add sendDefaultPii ([52e23b1](https://github.com/castle2668/maplestory-shop/commit/52e23b1090ef83120913b1faa3f3721013fda338))
* **Infra:** Resolve SonarCloud issues in CI and global-error ([9f5a1ec](https://github.com/castle2668/maplestory-shop/commit/9f5a1ece6d946e6acb452ab3013110758eabdaf6))
* **Infra:** Use pnpm 8 in CI to match lockfile version ([2791278](https://github.com/castle2668/maplestory-shop/commit/2791278adba21a70cce6794f14d922af4dcbdc54))
* **Module:** Add cart coupon apply/remove flow ([e1e663d](https://github.com/castle2668/maplestory-shop/commit/e1e663d8ccb443091256a40e6ac028e2cc46e77f))
* **Module:** Fix order checkout coupon cleanup and recipient info ([a8a876a](https://github.com/castle2668/maplestory-shop/commit/a8a876afab0ad3bf9d076977dff6c866fd07369c))
* npm audit ([9e58f83](https://github.com/castle2668/maplestory-shop/commit/9e58f83597171de62f7473fe4726364a68f68cd6))
* npm audit ([8c61181](https://github.com/castle2668/maplestory-shop/commit/8c611817bf2235a162df816499199a810db9a2b4))
* npm audit ([63aca50](https://github.com/castle2668/maplestory-shop/commit/63aca506696d225ab857007539d662e7e0ff9276))
* npm audit ([22c6c8d](https://github.com/castle2668/maplestory-shop/commit/22c6c8d728f4c60a4d09c0c0625e513ceecbc94a))
* npm audit ([be8cffd](https://github.com/castle2668/maplestory-shop/commit/be8cffdc11691a3897d1885241619bec60700299))
* swiper 6 ([56b604d](https://github.com/castle2668/maplestory-shop/commit/56b604d751021449a691edb81d1599f1e5b37c5d))
* swiper 6 ([21f7365](https://github.com/castle2668/maplestory-shop/commit/21f7365ca65a58589db9b6335f4405a4be745bd4))
* swiper version ([daaecdc](https://github.com/castle2668/maplestory-shop/commit/daaecdc322a1d5d627fd56b2aabb9f8bab098643))
* upgrade axios from 0.21.4 to 0.27.2 ([d1333c2](https://github.com/castle2668/maplestory-shop/commit/d1333c22472763eaeab0544d5cfbdacea33b886d))
* upgrade axios from 0.27.2 to 0.28.1 ([ccd52fe](https://github.com/castle2668/maplestory-shop/commit/ccd52fedb966acead21db87c24843eabe437ce3f))
* upgrade axios from 0.27.2 to 0.29.0 ([e235a39](https://github.com/castle2668/maplestory-shop/commit/e235a39ac3f1aa60fdd58d22bd27ffb4c6517072))
* upgrade bootstrap from 4.6.0 to 4.6.2 ([e8e4a61](https://github.com/castle2668/maplestory-shop/commit/e8e4a61c487a765ff0eaeb3d15d20d69e8fd70ee))
* upgrade bootstrap from 5.0.0 to 5.3.3 ([ac9ac2a](https://github.com/castle2668/maplestory-shop/commit/ac9ac2a225829a29aa821a771c1e5f21590aa1b0))
* upgrade core-js from 3.11.0 to 3.29.0 ([85ea6d9](https://github.com/castle2668/maplestory-shop/commit/85ea6d96db9b7db51f549c0649a62444304ef621))
* upgrade core-js from 3.29.0 to 3.29.1 ([c8cddb8](https://github.com/castle2668/maplestory-shop/commit/c8cddb8da224d8e249eb2b38388013f75761a86b))
* upgrade core-js from 3.29.1 to 3.30.0 ([5ce4c3a](https://github.com/castle2668/maplestory-shop/commit/5ce4c3a1bad1a94a324769f875e9cc2190315074))
* upgrade core-js from 3.30.0 to 3.38.1 ([73738c6](https://github.com/castle2668/maplestory-shop/commit/73738c6072cb2c602b5a33be53beab279ada00be))
* upgrade core-js from 3.38.1 to 3.39.0 ([7f5a659](https://github.com/castle2668/maplestory-shop/commit/7f5a659400a715846380fddc3681d7a9d484883d))
* upgrade jquery from 3.6.0 to 3.6.3 ([2a5adc3](https://github.com/castle2668/maplestory-shop/commit/2a5adc36a2cbc8adf5557a0ed1826e86be780909))
* upgrade jquery from 3.6.3 to 3.6.4 ([0ba899e](https://github.com/castle2668/maplestory-shop/commit/0ba899ebb79fde466779a59246ba7aeae32826e3))
* upgrade jquery from 3.6.4 to 3.7.0 ([e6d6ed4](https://github.com/castle2668/maplestory-shop/commit/e6d6ed420cba0907274269e6e8aad36199f82fe4))
* upgrade jquery from 3.7.0 to 3.7.1 ([17e7147](https://github.com/castle2668/maplestory-shop/commit/17e7147a98f42435421af87082d2c5325d831ab3))
* upgrade vee-validate from 3.4.5 to 3.4.15 ([129b55b](https://github.com/castle2668/maplestory-shop/commit/129b55b417db3d6035815f4b771fa73f97b999d2))
* upgrade vue from 2.7.14 to 2.7.16 ([b4a89d9](https://github.com/castle2668/maplestory-shop/commit/b4a89d9b42f18c9d13bd80dfd282dbd9f46507a1))
* upgrade vue-axios from 3.2.4 to 3.5.2 ([8303d0f](https://github.com/castle2668/maplestory-shop/commit/8303d0f9e083c867f02d4d759bddcc19e985cdc8))
* upgrade vue-i18n from 8.24.3 to 8.28.2 ([6cb22aa](https://github.com/castle2668/maplestory-shop/commit/6cb22aa290b4164142161fe387354d596cb25b2e))
* upgrade vue-router from 3.5.1 to 3.6.5 ([974c669](https://github.com/castle2668/maplestory-shop/commit/974c669d9123625274862679d61702ee4ff149a8))
* use node 14 ([53d5fd2](https://github.com/castle2668/maplestory-shop/commit/53d5fd23a431d6f1a723c11fa4c83d0e5b6ca821))
* vee-validate v2 email 欄位 type 改 text ([b60c499](https://github.com/castle2668/maplestory-shop/commit/b60c499e28c5e78244402b8b07438db7d87ac409))
* **Vendor:** Pin @types/pg to 8.11.11 for Prisma adapter compatibility ([6103f6f](https://github.com/castle2668/maplestory-shop/commit/6103f6f5c7bd1c9ce378cec29c2799c326ce47e0))
* **Vendor:** Resolve npm audit vulnerabilities ([22ba055](https://github.com/castle2668/maplestory-shop/commit/22ba05517aa1dd84e7a0e9f0457369808648962f))
* **Vendor:** Upgrade Next.js to 16.1.7 for security patches ([8f5685e](https://github.com/castle2668/maplestory-shop/commit/8f5685ef0f87d921a76c6a781a8b9919a399590d))
* **Views:** Add unoptimized prop to animated GIF images ([a5c415d](https://github.com/castle2668/maplestory-shop/commit/a5c415d9c6b589bf7229f238248a28692cad1cc4))
* **Views:** Fix API error propagation, Vue-era field mapping, and UI polish ([d9d9f45](https://github.com/castle2668/maplestory-shop/commit/d9d9f4585294eb96cd96879e90d0cd2402bb3736))
* **Views:** Fix cart dialog width and padding inconsistency ([c6a36e4](https://github.com/castle2668/maplestory-shop/commit/c6a36e48414b7be351899b682c8001b27cae11b1))
* **Views:** Fix checkout page quantity display and table key warning ([385d908](https://github.com/castle2668/maplestory-shop/commit/385d908319312a47ae82e3b2af0459e37015b337))
* **Views:** Replace deprecated onKeyPress with onKeyDown ([3b98931](https://github.com/castle2668/maplestory-shop/commit/3b989317a8729135cf35a7c6cf446a38098bc0ee))
* **Views:** Set min-width on Header dropdown to prevent email truncation ([bdef3e2](https://github.com/castle2668/maplestory-shop/commit/bdef3e23315be0e41951b9b8b46a5d95f462c166))
* **Views:** Standardize homepage heading RWD and swiper layout ([2586c50](https://github.com/castle2668/maplestory-shop/commit/2586c50ccb18a7173e81c051b8b6860dc1f18033))
* **Views:** Unify brand color with primary token and fix mobile overflow ([0f02db4](https://github.com/castle2668/maplestory-shop/commit/0f02db4c5898b7c83fedeca1ffbd2abeb4a9420f))
* 修改 axios instance headers ([2e837ef](https://github.com/castle2668/maplestory-shop/commit/2e837ef6e7131ec8cd5990758b71383227b2a71d))
* 修正六角 API  調整後無法驗證登入的問題 ([851d95c](https://github.com/castle2668/maplestory-shop/commit/851d95c26d6c15590a2b4b592bc51d86f45cebb6))
* 修正登入後台功能 ([bdbc6ba](https://github.com/castle2668/maplestory-shop/commit/bdbc6ba8a2a3b4f8193e317f159a53aa88956857))
* 修正購物車 Table 排版問題 ([97ba9dc](https://github.com/castle2668/maplestory-shop/commit/97ba9dca4a11e644ec593e8a0bb7d6d452596f95))
* 修正陣列解構賦值 & vue.config.js LF 與 CRLF 之問題 ([d4f225e](https://github.com/castle2668/maplestory-shop/commit/d4f225e369d1af7f7641d0de9af907f1f1de0fa7))
* 修正首頁 RouterLink 恆亮問題 ([b91d946](https://github.com/castle2668/maplestory-shop/commit/b91d946786d833de11b39446938e715e26e94f79))
* 安裝 vue-awesome-swiper 與 swiper 套件、加上後台的導航守衛 ([026eb4a](https://github.com/castle2668/maplestory-shop/commit/026eb4a07d0b3df1640dbf63705111a5c87fd3bb))
* 購物車 ios 排版問題 ([d73294b](https://github.com/castle2668/maplestory-shop/commit/d73294b69df21eec841955b34eaab8366272140b))


### Performance Improvements

* **Infra:** Add database indexes for common queries ([b5e7e5f](https://github.com/castle2668/maplestory-shop/commit/b5e7e5f63c9b742fa166d6b426e4af6a71cefb6e))
