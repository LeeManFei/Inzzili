# Inzzili Sdn Bhd 網站

Inzzili Sdn Bhd 的家具展示網站。客戶可以瀏覽產品，再通過 WhatsApp 或詢問表單聯絡公司。網站沒有網上付款功能。

- **公開網站**：首頁、產品列表（分類、搜索、排序）、產品詳情、關於我們、聯絡我們
- **客戶帳號** `/en/account`：客戶可以註冊和登錄，收藏喜歡的家具，查看自己詢問的處理狀態。登錄後填詢問表單會自動帶出名字、電話和電郵
- **三種語言**：英文 `/en`、馬來文 `/ms`、中文 `/zh`
- **後台** `/en/admin`：
  - **員工（Staff）**：管理產品和照片、處理客戶詢問
  - **管理員（Admin）**：員工能做的全部，加上管理分類、用戶、客戶帳號和網站設置

## 技術組合

| 部分 | 用了什麼 |
|---|---|
| 框架 | Next.js 16 + React 19 + TypeScript |
| 樣式 | Tailwind CSS 4 + shadcn/ui |
| 多語言 | next-intl（翻譯文字在 `messages/` 文件夾） |
| 數據庫 | PostgreSQL + Prisma 7。本地用 `prisma dev`，上線用 Neon |
| 照片 | 存在數據庫裡，上傳前在瀏覽器自動壓縮 |
| 部署 | Netlify |

---

## 在自己電腦上運行

第一次需要先運行 `npm install`。

每次開機後：

```bash
npm run db:dev     # 啟動本地數據庫（在背景運行）
npm run dev        # 啟動網站
```

然後打開：

- 網站：<http://localhost:3000>
- 後台登錄：<http://localhost:3000/en/login>，帳號密碼在 `.env` 的 `ADMIN_EMAIL` 和 `ADMIN_PASSWORD`

其他常用命令：

| 命令 | 作用 |
|---|---|
| `npm run db:studio` | 用網頁介面直接查看和修改數據庫 |
| `npm run db:seed` | 數據庫是空的時候，建立 admin 帳號、分類和示範產品 |
| `npm run typecheck` | 檢查代碼有沒有類型錯誤 |
| `npm run lint` | 檢查代碼寫法 |

---

## 想改什麼，去哪裡改

| 想改的東西 | 位置 |
|---|---|
| 公司電話、WhatsApp、地址、營業時間、社交媒體 | **後台 → Settings**（不用改代碼） |
| 產品、照片、價格、庫存 | **後台 → Products** |
| 分類 | **後台 → Categories** |
| 客戶帳號（停用、重設密碼） | **後台 → Customers**（只限管理員） |
| 網站上的固定文字（標語、關於我們等） | `messages/en.json`、`messages/ms.json`、`messages/zh.json` |
| 品牌顏色 | `src/app/globals.css` 最上面的 `@theme` |
| 字體 | `src/app/[locale]/layout.tsx` |
| Logo | `public/logo.png`（512×512），瀏覽器小圖標是 `src/app/icon.png` |
| 分類可選的圖標 | `src/components/category-icon.tsx` |
| 數據庫結構 | `prisma/schema.prisma`，改完運行 `npm run db:migrate` |

**加新的翻譯文字**：三個 `messages/*.json` 都要加同一個 key。英文 key 打錯字的話，`npm run typecheck` 會報錯。

### 文件夾結構

```
messages/                三種語言的翻譯文字
prisma/                  數據庫結構、遷移記錄和示範數據
public/                  Logo 等靜態文件
src/
  app/
    [locale]/(site)/     公開網站頁面（account/ 是客戶帳號頁面）
    [locale]/admin/      後台頁面
    [locale]/login/      員工登錄（客戶登錄在 (site)/account/login）
    actions/             保存數據的服務器函數（產品、詢問、用戶……）
    api/                 照片上傳和讀取
  components/
    site/                公開網站組件
    admin/               後台組件
    ui/                  shadcn/ui 基礎組件
  i18n/                  多語言設置
  lib/                   數據庫連接、登錄、工具函數
  proxy.ts               語言跳轉，以及後台和客戶帳號的登錄檢查
```

---

## 上線到 Netlify（免費）

### 1. 建立 Neon 數據庫

1. 到 <https://neon.tech> 註冊，新建一個 project。Region 選 **AWS US East 2 (Ohio)**。
   - 為什麼不選新加坡？Netlify 免費版的服務器固定在美國俄亥俄州（改地區要付費）。網站每打開一頁要查幾次數據庫，數據庫放在新加坡的話，每次查詢都要橫跨太平洋，頁面會慢大約 1 秒。數據庫和服務器放在同一個地方，查詢幾乎不花時間。
2. 在 **Connection details** 複製兩個連接字串：
   - **Pooled connection**，之後填到 `DATABASE_URL`
   - **Direct connection**（取消勾選 “Pooled”），之後填到 `DIRECT_URL`

### 2. 把代碼放上 GitHub

1. 在 GitHub 新建一個 **Private** repository。
2. 把 `website` 文件夾的代碼推上去。`.env` 已經在 `.gitignore` 裡，不會被上傳。

### 3. 在 Netlify 部署

1. 到 <https://app.netlify.com>，點 **Add new site → Import an existing project**，選你的 GitHub repo。
2. 構建設置會自動讀取 `netlify.toml`，不用改。
3. 在 **Environment variables** 加入：

   | 名稱 | 值 |
   |---|---|
   | `DATABASE_URL` | Neon 的 Pooled connection |
   | `DIRECT_URL` | Neon 的 Direct connection |
   | `SESSION_SECRET` | 一串隨機字元，生成方法見下面 |

   生成 `SESSION_SECRET`：

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

4. 點 **Deploy**。構建時會自動建立數據庫表格。
5. 在 **Site configuration → Change site name** 改成 `inzzili`，網址就會變成 `https://inzzili.netlify.app`。

### 4. 建立正式網站的 admin 帳號

在自己電腦的 PowerShell 運行下面的命令，把引號裡的內容換成你的資料。`SEED_DEMO=false` 表示不放示範產品：

```powershell
$env:DATABASE_URL="Neon 的 Direct connection"
$env:ADMIN_EMAIL="你的電郵"
$env:ADMIN_PASSWORD="一個強密碼"
$env:SEED_DEMO="false"
npm run db:seed
```

完成後關掉這個 PowerShell 窗口，避免之後的命令連到正式數據庫。

### 以後更新網站

改完代碼後 `git push`，Netlify 會自動重新構建和上線。改過 `prisma/schema.prisma` 的話，先在本地運行 `npm run db:migrate`，把生成的 `prisma/migrations` 一起推上去，Netlify 構建時會自動套用到正式數據庫。

### 買了域名之後

1. 在 Netlify 的 **Domain management** 加上你的域名，例如 `inzzili.com.my`。
2. 在環境變量加 `SITE_URL=https://www.inzzili.com.my`，讓 sitemap 和分享連結用正確的網址。

---

## 免費額度提醒

- **Neon 免費版**：數據庫容量有限。網站上傳的照片會先壓縮成約 100–300 KB，幾百件產品沒問題。產品照片很多時，可以考慮把照片改存到 Cloudinary 等圖片服務。
- **Netlify 免費版**：每月流量和構建時間有上限，一般公司展示網站足夠。

具體額度會變動，以官網為準。

## 安全說明

- 員工和客戶的密碼都用 bcrypt 加密保存，網站和管理員都看不到原本的密碼。
- 員工和客戶用兩個不同的登錄 cookie（httpOnly）。員工 7 天後過期，客戶 30 天後過期。客戶帳號不能進入後台。
- 客戶忘記密碼時，管理員可以在 **後台 → Customers** 幫他重設，再通過 WhatsApp 告訴客戶。網站目前不會自動發送重設密碼的電郵（需要另外接電郵服務）。
- 每個後台頁面和每個保存操作都會檢查登錄和權限。員工或客戶帳號被停用後立即失去權限。
- 照片上傳只接受真正的 JPG、PNG 或 WebP 文件。
- 詢問表單和客戶註冊表單都有一個隱藏欄位，可以擋掉簡單的垃圾機器人。如果以後垃圾詢問很多，可以加 Cloudflare Turnstile 驗證。
