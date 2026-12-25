# DLTeam — Đặc tả thi công (giao việc cho subagent)

Tài liệu này là **bản hướng dẫn thi công** đi kèm `docs/CAU-TRUC-WEBSITE.md`. Đọc `CAU-TRUC-WEBSITE.md`
trước để biết bối cảnh và lý do kiến trúc; đọc tài liệu này để biết **làm đúng thứ gì, theo thứ tự
nào, kiểm bằng gì**.

Trạng thái: chưa có dòng code nào được sửa. Bản này viết ngày 15/12/2026 trên commit `370560a`.

Quy tắc đọc: mỗi bước Sx là một việc giao cho **một subagent**, làm xong bước đó, nghiệm thu,
rồi mới giao bước sau. Không gộp hai bước vào một lần giao. Ngoại lệ duy nhất: **S10 giao cho hai
subagent phản biện song song** và chỉ chấp thuận khi cả hai đồng thuận.

---

## 0. Quan hệ với tài liệu kiến trúc

- Tài liệu này chi tiết hoá `docs/CAU-TRUC-WEBSITE.md` (gọi tắt: **KT**). Số mục `KT §n` là tham
  chiếu tới mục n trong KT.
- Có hai chỗ tài liệu này điều chỉnh KT, đã cập nhật lại KT cho khớp:
  1. `DocsView` chưa làm ở v1: "Tài liệu" là một mục `status: 'soon'` trong registry, dùng
     `ToolView`. Khi có nội dung tài liệu thật mới tách `DocsView`.
  2. Icon công cụ không dùng file PNG mới: dùng bộ icon inline `ui/AppIcon.vue` với mã `qr`,
     `download`, `docs`.
- Nếu hai tài liệu còn chỗ nói khác nhau, KT là chuẩn về kiến trúc, tài liệu này là chuẩn về
  trình tự và điểm nghiệm thu. Ghi lại chỗ lệch vào báo cáo, đừng tự chọn.

---

## 1. Quyết định đã khoá (không được bàn lại)

| ID | Hạng mục | Chốt |
|---|---|---|
| L1 | Hosting | Shared hosting cPanel; fallback SPA bằng `.htaccess`; giữ `createWebHistory`; không hash mode |
| L2 | Ngôn ngữ mặc định | `vi`; `en` là bản dịch; `/` → `/vi` |
| L3 | URL | Mỗi ngôn ngữ một URL: `/vi/...`, `/en/...`; mọi link nội bộ qua `localePath()` |
| L4 | Thư viện UI | Chỉ Tailwind 4 + daisyUI 5. Bỏ Flowbite, Preline, `@tailwindplus/elements` CDN |
| L5 | Định vị | Khoa học công nghệ: công cụ + bài viết + đóng góp cộng đồng. Bỏ khối "Thiết kế website", bỏ rating/số người dùng giả, bỏ logo Google/Forbes |
| L6 | Bốn nguồn sự thật | `src/config/site.config.js`, `nav.config.js`, `tools.registry.js`, `src/i18n/locales/*.json` |
| L7 | Slug công cụ | Giữ slug hiện tại: `qr-code`, `taixuong`, `tailieu` (không đổi để khỏi phá link cũ) |
| L8 | Ngôn ngữ tài liệu/code | Văn xuôi tiếng Việt; tên file/biến/hàm, key kỹ thuật, lệnh giữ tiếng Anh |
| L9 | Commit/push | Subagent **không được** commit, push, hay tạo PR. Chỉ để thay đổi trong working tree và báo cáo |

---

## 2. Mục tiêu và phạm vi

**Mục tiêu (đo được):**

1. Mọi màn hình dùng chung layout; Header/Footer khai báo một lần; đổi một dòng trong `config/` là
   menu Header, menu mobile, Footer đổi theo.
2. Mỗi ngôn ngữ có URL riêng, có `hreflang`/`canonical`; F5 ở bất kỳ URL nào không ra 404.
3. Công cụ QR sau khi tách thành `features/qr/` chạy y như hiện tại (tạo QR, đổi kiểu, màu, logo,
   kích thước, tải PNG/JPG/SVG/PDF) và có test bao.
4. Trang chủ mới: `HeroSection` + `ToolCardGrid` (từ registry) + `ArticleList` + `ContributeBand`,
   không còn số liệu bịa.
5. Có lớp máy đọc: `robots.txt`, `sitemap.xml`, `llms.txt`, JSON-LD, `canonical`, `hreflang`, ảnh
   OG tuyệt đối.
6. Không thêm thư viện UI, không thêm dependency npm nào (trừ việc **xoá** dependency).

**Ngoài phạm vi (không làm trong 11 bước này):**

- Backend, endpoint `/mcp`, `openapi.json` (bước sau; xem KT §7 nhóm B).
- Chuyển SSG (Astro) — KT §10 Đợt 6.
- Viết nội dung bài viết thật (chỉ 1 bài mẫu), thiết kế lại hình minh hoạ hero, đổi font, đổi màu
  thương hiệu.
- Giao diện trang Tải xuống / Tài liệu (vẫn là trang "đang phát triển" cho tới khi có nội dung).
- Sửa logic tạo QR (chỉ di chuyển, không đổi hành vi, không đổi thư viện `qrcode-vue3`).

---

## 3. Bất biến (vi phạm là hỏng dự án)

1. **Không còn chuỗi hiển thị tiếng Việt/tiếng Anh nào trong `.vue`** sau bước S6 (trừ `aria-label`
   kỹ thuật đã có i18n key, và tên riêng "DLTeam").
2. **Không có cấu hình nào bị `provide`/`inject`** sau S4. `config/` chỉ được `import`.
3. **Không component nào viết cứng đường dẫn nội bộ** (`/qr-code`, `/vi/...`) sau S5; dùng
   `localePath()` hoặc `RouterLink` theo tên route.
4. **Không hardcode URL tuyệt đối của domain** trong component; chỉ `site.config.baseUrl`.
5. **Không có `import` chéo giữa các `features/`**.
6. Logic QR: cùng input → cùng output. Cụ thể: `dotsOptions` truyền vào `QRCodeVue3` phải giữ
   nguyên cấu trúc `{ type, color }`; `backgroundOptions` `{ color }`; kích thước mặc định 200;
   định dạng xuất `png|jpg|svg|pdf`; tên file tải về `dlteam-qr`.
7. Không xoá hoặc bỏ qua (`skip`/`todo`) test đang pass, trừ `HelloWorld.spec.js` (bước S1, có lý
   do). Số test chỉ được tăng.
8. Không sửa chuỗi bản dịch đang có (chỉ chuyển vị trí). Việc viết lại câu chữ chỉ được làm ở
   đúng các key liệt kê trong S7.

---

## 4. Môi trường đã kiểm chứng (chạy thật, 15/12/2026)

Máy sandbox: Linux, `node v26.13.1`, `npm 11.20.0`; `package.json` `engines` cho phép
`^20.19.0 || >=22.12.0` → hợp lệ. Docker/sandbox có mạng; `/tmp` mount `noexec` (đừng đặt script
chạy được ở `/tmp`).

| Việc | Lệnh | Kết quả đo |
|---|---|---|
| Cài dependency | `npm ci --no-audit --no-fund` | 501 gói, 31s |
| Build (baseline) | `npm run build` | thành công, 15.58s; `dist/` 2.0 MB |
| Bundle chính (baseline) | — | `index-*.js` **607.13 KB** (607.132 B), `index-*.css` **96.91 KB** (96.914 B — gồm +14,3 KB do Tailwind 4 quét cả `docs/*.md`; loại `docs` bằng `@source not` còn 82.58 KB) |
| Chunk trang QR | — | `QRCodeView-*.js` 97.33 KB (gzip 31.97) |
| Test (baseline) | `npx vitest run` | 1 file, **1 test** pass (`HelloWorld.spec.js`), 3.89s |
| Test e2e | `npm run test:e2e` | **không chạy được**: `~/.cache/ms-playwright` rỗng, chưa tải browser. Không nằm trong gate |
| Đã thử bỏ Flowbite/Preline (probe) | sửa trên bản copy, build lại | để lại số liệu, xem dưới |

**Kết quả probe (bản sao tại `/root/work/probe-dlteam`, không phải repo thật):** sau khi xoá code
chết, bỏ Flowbite/Preline khỏi `main.js`/`main.css`/`index.html`, thay lớp CSS của Flowbite bằng
lớp Tailwind (bảng ở S2), và thay 2 view tải xuống/tài liệu bằng stub:

- `index-*.js` 607.13 KB → **266.35 KB** (gzip 167.50 → 94.23) — giảm 56%
- `index-*.css` 96.91 KB → **71.68 KB** (có `@source not "../../docs"`; không có thì 78.49 KB)
- build 15.58s → **13.07s**, 120 module
- **Build FAILED** khi `Page404.vue` bị xoá mà `DownloadView.vue`/`TailieuView.vue` còn import nó:
  `Could not load .../src/composables/Page404.vue`. Đây là lý do S1/S2 phải sửa 2 view đó cùng lúc
  (xem S2).

Ba hệ quả rút ra từ probe, đã đưa vào các bước:

- Ngưỡng bundle ở S2: `index-*.js` **≤ 280 KB**, `index-*.css` **≤ 80 KB** (đo được 266.35 / 78.49).
- Phải thay lớp CSS token của Flowbite trước khi bỏ `@import "flowbite/src/themes/default"`, nếu
  không form QR mất style (17 chỗ `text-body`, 6 chỗ `text-heading`, 3 chỗ `rounded-base`, ...).
- Tab Basic/Advanced của QRCode.vue hiện do **JS của Flowbite** bật/tắt (`data-tabs-target`,
  panel có class `hidden`); `tab_active()` chỉ đổi state dots, không đổi hiển thị. Bỏ Flowbite JS
  là tab Nâng cao **không mở được** → S2 phải chuyển tab sang state Vue.

Công cụ kiểm tra bổ sung có sẵn: `curl` (không có trình duyệt headless), `npx vite preview`
(có fallback SPA) trên `127.0.0.1:4173`.

---

## 5. Bảng hành động theo file

Ký hiệu: **GIỮ** = không đổi trong cả 11 bước · **SỬA (Sx)** = sửa ở bước Sx · **CHUYỂN** = đổi
đường dẫn/tên · **XOÁ** · **MỚI**.

| Đường dẫn hiện tại | Hành động | Đích / ghi chú |
|---|---|---|
| `src/components/Header.vue` | CHUYỂN (S5) | `components/layout/SiteHeader.vue` + `NavDesktop` + `NavMobile` + `LangSwitch`; trước đó S2 sửa menu mobile tại chỗ |
| `src/components/Footer.vue` | CHUYỂN (S4/S5) | `components/layout/SiteFooter.vue`; bỏ khối SVG đã comment |
| `src/composables/logo_web.vue` | CHUYỂN (S5) | `components/layout/BrandLogo.vue`; logo lấy từ `site.config.logo` = `/images/logo.svg` (copy từ `src/assets/logo.svg` sang `public/images/logo.svg`) |
| `src/components/Hero.vue` | SỬA→CHUYỂN (S7) | `components/sections/HeroSection.vue`, có props; bỏ rating + logo Google/Forbes |
| `src/components/Explore.vue` | XOÁ (S7) | thay bằng `sections/ToolCardGrid.vue` (đọc registry) + `ArticleList.vue` |
| `src/components/QRCode.vue` | TÁCH (S6) | `features/qr/QrTool.vue`, `QrForm.vue`, `QrPreview.vue`, `qr.options.js`, `qr.constants.js` |
| `src/components/CreateQR.vue` | XOÁ (S6) | logic gộp vào `QrPreview.vue`; bỏ `value="dev.ttp"` |
| `src/composables/Page404.vue` | CHUYỂN (S5) | `views/NotFoundView.vue`, có i18n |
| `src/views/HomeView.vue` | SỬA (S5, S7) | S5 bỏ Header/Footer tự bọc; S7 thay nội dung |
| `src/views/QRCodeView.vue` | XOÁ (S5) | route sinh từ registry, `views/ToolView.vue` |
| `src/views/DownloadView.vue`, `TailieuView.vue` | SỬA (S2) → XOÁ (S5) | S2 thay nội dung bằng stub "đang phát triển" (bỏ import Page404); S5 xoá vì registry `soon` dùng `ToolView` |
| `src/views/AboutView.vue`, `TestView.vue` | XOÁ (S1) | bỏ route `/about`, `/test` |
| `src/components/Gioi_thieu.vue`, `Description.vue`, `Contact.vue`, `HelloWorld.vue`, `icons/*` | XOÁ (S1) | không ai dùng |
| `src/components/__tests__/HelloWorld.spec.js` | XOÁ (S1) | thay bằng `src/__tests__/i18n.spec.js` (test thật, xem S1) |
| `e2e/vue.spec.js` | XOÁ (S1) | test mẫu; e2e làm lại khi có browser |
| `src/assets/variants.css` | XOÁ (S1) | không được import ở đâu |
| `tailwind.config.js` | XOÁ (S1) | Tailwind 4 CSS-first, file không được nạp |
| `src/App.vue` | VIẾT LẠI (S4→S5) | chỉ còn `<RouterView/>`; hết `provide` |
| `src/main.js` | SỬA (S2, S3, S5) | S2 bỏ import flowbite/preline; S3 đổi nguồn i18n; S5 đổi mặc định locale + hook router |
| `src/router/index.js` | VIẾT LẠI (S1, S5) | S1 bỏ /about /test; S5 thành `/:locale/...`, sinh route công cụ từ registry |
| `src/assets/main.css` | SỬA (S2) | chỉ còn `@import "tailwindcss"; @plugin "daisyui";` + import `tokens.css` (S5) |
| `index.html` | SỬA (S2) | bỏ script `node_modules/preline` và CDN `@tailwindplus/elements`; `lang="vi"`; title; favicon `/images/logo.svg`; bỏ comment flowbite cũ |
| `public/language/vi.json`, `en.json` | CHUYỂN (S3) | `src/i18n/locales/{vi,en}.json`, cấu trúc lồng nhau, đổi tên key (bảng S3) |
| `public/images/*` | GIỮ | S7 thêm `hero.jpg` (tải từ Cloudinary về) nếu giữ hình cũ |
| `.htaccess` (chưa có) | MỚI (S5) | tạo ở `public/.htaccess` để Vite copy vào `dist/` |
| `src/config/site.config.js`, `nav.config.js`, `tools.registry.js` | MỚI (S4) | xem S4 |
| `src/composables/useNav.js`, `useSeo.js`, `useToolMeta.js`, `useLocale.js` | MỚI (S4/S5/S8) | xem bước tương ứng |
| `src/layouts/*`, `src/components/layout/*`, `sections/*`, `ui/*` | MỚI (S5, S7) | xem S5, S7 |
| `src/content/articles/*`, `views/ArticlesView.vue`, `ArticleView.vue` | MỚI (S7) | xem S7 |
| `scripts/gen-static.mjs` (sitemap, llms.txt), `public/robots.txt`, `src/views/LegalView.vue` | MỚI (S8) | xem S8 |

---

## 6. Các bước thi công

Mỗi bước: **Vì sao** → **Chạm file nào** → **Làm gì** → **Kiểm thử (gate)** → **Báo cáo**.
Gate phải chạy bằng lệnh, dán nguyên output vào báo cáo. Gate fail thì sửa code, không sửa gate.

### S0 — Baseline (không sửa file)

**Vì sao:** mọi ngưỡng ở các bước sau đối chiếu với số đo hôm nay; không có baseline thì không biết
thay đổi làm nặng hay nhẹ đi.

**Làm gì:**
1. `git status --short` (phải thấy `?? docs/`), `git log -1 --oneline`, `node -v`, `npm -v`.
2. `npm ci --no-audit --no-fund`.
3. `npm run build`; ghi `du -sh dist`, kích thước `dist/assets/index-*.js`, `index-*.css`.
4. `npx vitest run`.

**Gate:**
- `git status --short` không có file nguồn nào bị sửa.
- Build thành công; 3 số bundle ghi được.
- Test: 1 file / 1 test pass.
- Nếu số khác bảng §4 quá 20% (ví dụ node khác đời, thiếu mạng) → **dừng, báo lại**, không tự sửa.

**Báo cáo:** output 4 lệnh trên + 3 số bundle.

---

### S1 — Xoá code chết, route rác; thêm test nền tảng

**Vì sao:** code chết làm nhiễu mọi tìm kiếm sau này và giữ lại import làm hỏng build (probe cho
thấy xoá `Page404` làm fail build khi view còn import). Test nền tảng i18n phải có từ đây để mọi
bước sau nếu làm lệch key thì fail ngay.

**Chạm file:** xoá danh sách ở §5 (nhóm XOÁ S1); sửa `src/router/index.js`; tạo
`src/__tests__/i18n.spec.js`.

**Làm gì:**
1. Xoá đúng các file sau (và thư mục `src/components/icons/`):
   `HelloWorld.vue`, `Description.vue`, `Contact.vue`, `Gioi_thieu.vue`, `Page404.vue`,
   `AboutView.vue`, `TestView.vue`, `variants.css`, `tailwind.config.js`, `e2e/vue.spec.js`,
   `src/components/__tests__/HelloWorld.spec.js`.
   `Page404.vue` bị xoá thì `DownloadView.vue` và `TailieuView.vue` sẽ gãy import — **sửa chúng
   ngay trong bước này**: bỏ import `Page404`, thay bằng một khối "đang phát triển" tĩnh (dùng
   chung markup, chưa cần i18n ở bước này), xem S2 mục 6 để biết nội dung chính xác.
2. Trong `src/router/index.js`: bỏ route `/about` và `/test` (và import tương ứng).
3. Xoá khối HTML đã comment trong `Footer.vue` (khối SVG lớn) — chỉ phần comment, giữ logo thật.
4. Xoá khối comment “<!-- ... QR Code Colors ... -->” (dòng ~641–692) trong `QRCode.vue`.
5. Xoá comment `//import ...` vô nghĩa trong `main.js` (`v-onboarding` comment trùng 2 lần).
6. Tạo `src/__tests__/i18n.spec.js`:
   - Đọc `public/language/vi.json` và `en.json` bằng `import` (JSON import).
   - Phép `flatten(obj, prefix)` đệ quy để chịu được cấu trúc lồng sau S3.
   - Test 1: tập key của vi bằng tập key của en (khớp hoàn toàn).
   - Test 2: không giá trị nào rỗng/whitespace; mọi giá trị là string.
   - Không hardcode số key 59 — để test tự đếm và phụ thuộc cặp file.

**Gate:**
```
npx vitest run          # 1 file, 2 tests passed
npm run build           # thành công; ghi lại 2 số bundle
grep -rn "AboutView\|TestView\|HelloWorld\|Gioi_thieu\|variants.css\|tailwind.config" src  # 0 dòng
```
- Test pass ≥ 2 (baseline 1 → 2, đi lên).
- Bundle không tăng quá 1% so với baseline.

**Báo cáo:** danh sách file đã xoá; output vitest; output build; số bundle.

---

### S2 — Gỡ Flowbite + Preline + CDN; thay token CSS; tab QR và menu mobile bằng state Vue

**Vì sao:** Flowbite/Preline là 340 KB JS kéo index chunk từ 266 KB lên 607 KB (đo được), gây
request 404 (preline script) và là lý do menu mobile/tab phụ thuộc JS ngoài. Nhưng chúng cũng
đang cung cấp (a) lớp CSS token mà 17 chỗ trong form QR dùng, (b) JS bật tab Basic/Advanced. Nên
ba việc phải làm cùng bước: bỏ thư viện, thay token, thay hành vi tab/menu bằng Vue.

**Chạm file:** `package.json`, `package-lock.json` (do npm sửa), `index.html`, `src/main.js`,
`src/assets/main.css`, `src/components/QRCode.vue`, `src/views/QRCodeView.vue`,
`src/components/Header.vue`, `src/views/DownloadView.vue`, `src/views/TailieuView.vue`, và các file
có lớp token Flowbite (grep để tìm).

**Làm gì:**
1. `package.json`: **xoá** khỏi `dependencies`: `flowbite`, `preline`, `flyonui`, `i18next`,
   `react-i18next`, `qrcode`, `qrcodejs2`, `vue-qrcode`. Giữ `daisyui`, `qrcode-vue3`, `v-onboarding`,
   `@vueuse/head`, `vue`, `vue-i18n`, `vue-router`, `@tailwindcss/vite`.
   Chạy `npm install --no-audit --no-fund` để cập nhật lock (sau đó `npm ci` phải chạy được).
2. `main.js`: bỏ `import 'preline'`, `import 'flowbite'`, `import { initFlowbite } from 'flowbite'`,
   và lời gọi `initFlowbite()`.
3. `src/assets/main.css`: chỉ còn 3 dòng:
   ```
   @import "tailwindcss";
   @plugin "daisyui";
   @source not "../../docs";
   ```
   Bỏ 2 `@import` flowbite/preline và khối `@tailwind` đã comment. Dòng `@source not` là bắt buộc:
   Tailwind 4 quét cả file `.md`, tài liệu trong `docs/` làm CSS phình thêm ~14 KB (đo được: 96.91 KB
   so với 82.58 KB khi loại).
4. `index.html`: bỏ `<script src="./node_modules/preline/dist/preline.js">`, bỏ
   `<script src="https://cdn.jsdelivr.net/npm/@tailwindplus/elements@1">`, bỏ khối comment flowbite,
   bỏ 2 comment `<script src="https://unpkg.com/vue...">`. Đặt `lang="vi"`, title
   `DLTeam – Công cụ và kiến thức khoa học công nghệ`, favicon `/images/logo.svg` (copy
   `src/assets/logo.svg` → `public/images/logo.svg`; không xoá file cũ vì còn dùng ở S5).
5. Thay lớp token Flowbite → Tailwind, đúng bảng sau, trong toàn bộ `src/**/*.vue` (giữ nguyên
   class dark: nếu có):

   | Flowbite | Thay bằng |
   |---|---|
   | `text-body` | `text-gray-600` |
   | `text-heading` | `text-gray-900` |
   | `text-fg-brand` | `text-blue-700` |
   | `text-fg-disabled` | `text-gray-400` |
   | `bg-neutral-secondary-medium` | `bg-gray-50` |
   | `border-default-medium` | `border-gray-300` |
   | `rounded-base` | `rounded-lg` |
   | `focus:ring-brand` | `focus:ring-blue-500` |
   | `focus:border-brand` | `focus:border-blue-500` |

   Không đổi `text-base*`, `border-base-300`, `bg-base-100` (daisyUI/Tailwind, giữ nguyên).
6. `DownloadView.vue`, `TailieuView.vue`: nội dung tạm (bỏ Header/Footer cũng được nếu S5 làm lại,
   nhưng phải build được): `<Header/>`, `<main class="mx-auto max-w-3xl px-6 py-24 text-center">` với
   `<h1>Đang phát triển</h1>` + một câu mô tả, `<Footer/>`. Không dùng `Page404` nữa.
7. `QRCodeView.vue`: bỏ `import { initFlowbite } from 'flowbite'`, bỏ `onMounted(initFlowbite)`, bỏ
   `import { onMounted } from 'vue'` nếu không dùng.
8. `QRCode.vue`: bỏ `import { initFlowbite } from 'flowbite'` + `initFlowbite()` trong `onMounted`;
   bỏ `import label from 'daisyui/components/label'` (không dùng) và các import comment
   (`vue-qrcode`, `QRCode`).
9. **Tab Basic/Nâng cao bằng state Vue** trong `QRCode.vue` (tạm tại chỗ, S6 sẽ tách):
   - Thêm `const tab = ref('basic')`; xoá `tap_onl` và `tab_active`.
   - Hai nút tab: `@click="tab='basic'"`, `@click="tab='advanced'"`, `:aria-selected="tab==='basic'"`.
   - Hai panel: bỏ class `hidden`, dùng `v-show="tab==='basic'"` / `v-show="tab==='advanced'"`.
   - Thay `watch(tap_onl, ...)` bằng `watch(tab, (v) => { if (v==='advanced') { edit_dot.value = dots_nangcao.value; wrapper2.value?.start() } else { edit_dot.value = dots_coban.value } })`.
   - Bỏ thuộc tính `data-tabs-target` (không còn ai đọc).
10. `Header.vue` menu mobile bằng state: thêm `const open = ref(false)`; nút hamburger bỏ
    `data-collapse-toggle`/`aria-controls` cũ, thêm `@click="open=!open"`, `:aria-expanded="open"`,
    `aria-controls="site-nav"`; div menu bỏ class `hidden` tĩnh, dùng
    `:class="open ? 'block' : 'hidden'"` (giữ `md:flex md:w-auto`). Đóng menu khi click một link
    (`@click="open=false"`).

**Gate:**
```
npx vitest run                                   # 2 tests pass (từ S1)
npm run build                                    # thành công, ghi 3 số
ls -l dist/assets/index-*.js dist/assets/index-*.css
grep -rn "flowbite\|preline\|tailwindplus" src index.html package.json   # 0 dòng
grep -rn "data-collapse-toggle\|data-tabs-target\|initFlowbite" src        # 0 dòng
npm ls flowbite preline 2>&1                     # không còn trong cây
```
- `index-*.js` **≤ 280 KB** (probe đo 266.35 KB; baseline 607.13).
- `index-*.css` **≤ 80 KB** (probe 71.68; baseline 96.91 có docs / 82.58 khi loại docs).
- `npm ci` chạy lại được từ lock mới.
- Kiểm bằng mắt (không có browser headless → người nhận tự mở `npm run preview`): trang
  `/qr-code` tab **Cơ bản** hiện form 14 loại; bấm **Nâng cao** hiện panel nâng cao (accordion
  mở/đóng được; nếu accordion dựa vào CSS Flowbite mà vỡ, thay `<input type="radio">` bằng
  `<details>` — ghi rõ trong báo cáo); không ô nào mất viền/nền; menu mobile 390px mở/đóng được.

**Báo cáo:** 3 số bundle trước/sau, output các lệnh grep, ghi chú accordion có phải thay không.

---

### S3 — i18n: chuyển sang `src/i18n/locales/`, đặt tên key theo không gian tên

**Vì sao:** hiện 59 key phẳng, tên ghép dài (`qrcode_nc_des_logo_10`) không ai đoán được, nằm
trong `public/` (thư mục file tĩnh, không phải module). Key phải theo không gian tên để thêm
ngôn ngữ/công cụ mới không đụng nhau.

**Chạm file:** tạo `src/i18n/index.js`, `src/i18n/locales/vi.json`, `en.json`; xoá
`public/language/*`; sửa mọi `t('...')` trong `src`; sửa `main.js`; sửa
`src/__tests__/i18n.spec.js` (đường dẫn import).

**Làm gì:**
1. Tạo `src/i18n/locales/vi.json` và `en.json` **cấu trúc lồng nhau** (bỏ `keySeparator: false`),
   theo bảng đổi tên sau. Giá trị **giữ nguyên từng chữ** (kể cả `{0}`), trừ 4 key đánh dấu `BỎ`.

   | Key cũ | Key mới |
   |---|---|
   | `header_link_ref_trang_chu` | `nav.home` |
   | `header_link_ref_tai_xuong` | `nav.download` |
   | `header_link_ref_qr_code` | `nav.qr` |
   | `header_link_ref_tai_lieu` | `nav.docs` |
   | `header_link_ref_dieu_khoang` | `nav.terms` |
   | `header_link_ref_chinh_sach` | `nav.privacy` |
   | `hero_intro` | `hero.eyebrow` |
   | `hero_title` | `hero.title` |
   | `hero_describe` | `hero.lead` |
   | `hero_btn_main` | `hero.ctaPrimary` |
   | `hero_btn_secondary` | `hero.ctaSecondary` |
   | `hero_rating` | `hero.rating` (giữ số nhiều dạng `{0}`; S7 xoá hẳn — xem ghi chú dưới bảng) |
   | `explore_intro` | `home.tools.eyebrow` |
   | `explore_title` | `home.tools.title` |
   | `explore_describe` | `home.tools.lead` |
   | `explore_media_download_title` | `tool.download.title` |
   | `explore_media_download_describe` | `tool.download.desc` |
   | `explore_qr_title` | `tool.qr.title` |
   | `explore_qr_describe` | `tool.qr.desc` |
   | `explore_share_code_title` | `tool.docs.title` |
   | `explore_share_code_describe` | `tool.docs.desc` |
   | `explore_desgin_web_title`, `explore_desgin_web_describe` | **BỎ** (khối "Thiết kế website") |
   | `qrcode_title` | `tool.qr.pageTitle` |
   | `qrcode_describe` | `tool.qr.pageDesc` |
   | `qrcode_coban` | `qr.tab.basic` |
   | `qrcode_nangcao` | `qr.tab.advanced` |
   | `qrcode_chinh_sach` | `qr.privacy` |
   | `qrcode_mota_hien` | `qr.empty` |
   | `qrcode_save` | `qr.download` |
   | `qrcode_sangtao` | `qr.advanced.heading` |
   | `qrcode_nc_title_pc` | `qr.advanced.pc.title` |
   | `qrcode_nc_des_pc_1/2` | `qr.advanced.pc.p1/p2` |
   | `qrcode_nc_title_ms` | `qr.advanced.style.title` |
   | `qrcode_nc_des_ms_1..4` | `qr.advanced.style.p1..p4` |
   | `qrcode_nc_title_logo` | `qr.advanced.logo.title` |
   | `qrcode_nc_des_logo_1..11` | `qr.advanced.logo.p1..p11` |
   | `qrcode_nc_title_kichthuoc` | `qr.advanced.size.title` |
   | `qrcode_nc_des_kichthuoc_1/2` | `qr.advanced.size.p1/p2` |
   | `qrcode_nc_title_dinhdang` | `qr.advanced.format.title` |
   | `qrcode_nc_des_dinhdang_1/2` | `qr.advanced.format.p1/p2` |
   | `footer_describe` | `footer.describe` |
   | `footer_copyright` | `footer.copyright` |

   Ghi chú `hero_rating`: S3 **giữ** key, đổi tên thành `hero.rating`, vì `Hero.vue` còn dùng tới
   S7; S7 xoá component `Hero.vue` và xoá key `hero.rating` khỏi cả 2 file. Không xoá sớm hơn.
2. `src/i18n/index.js`: `export const messages = { vi, en }`, `export const DEFAULT_LOCALE = 'vi'`,
   `export const LOCALES = ['vi','en']`. Không tạo i18n instance ở đây (việc của `main.js`).
3. `main.js`: bỏ `keySeparator: false`; `locale` lấy từ `DEFAULT_LOCALE`; `fallbackLocale: 'en'`
   (bản dịch thiếu thì rơi về en, và test S1 chặn thiếu key nên hiếm khi xảy ra).
4. Cập nhật mọi `t('key_cu')` → `t('key.moi')` trong `src`. Không đổi chuỗi hiển thị.
5. Xoá `public/language/`. Sửa `src/__tests__/i18n.spec.js` import `../i18n/locales/vi.json` và `en.json`
   (giữ nguyên 2 test, không giảm assertion).

**Gate:**
```
npx vitest run          # 2 tests pass
npm run build           # thành công
grep -rn "public/language\|keySeparator" src      # 0 dòng
grep -rnoE "t\(\"[a-z_]+[a-z0-9_]*\"\)" src        # 0 dòng (không còn key phẳng kiểu cũ)
grep -rn "hero\.rating\|nav\.home\|qr\.advanced\.logo\.p11" src/i18n/locales/vi.json   # có
```
- JSON hợp lệ, cả 2 file cùng số key lá (test chứng minh).
- `git diff --stat` không có file nào trong `public/language` ngoài việc bị xoá.

**Báo cáo:** số key lá trước (59) và sau; output vitest; 3 dòng grep.

---

### S4 — Bốn nguồn sự thật: `site.config.js`, `nav.config.js`, `tools.registry.js`, `useNav`

**Vì sao:** menu đang khai báo 2 lần (App.vue và Header.vue), thông tin site rải rác, danh sách
14 loại QR nằm trong App.vue rồi `provide` — thêm một mục phải sửa 2 file. Gom vào config để mọi
thứ khác đọc.

**Chạm file:** tạo `src/config/site.config.js`, `nav.config.js`, `tools.registry.js`,
`src/composables/useNav.js`, `src/features/qr/qr.options.js` (chuyển mảng `list_qr` từ App.vue),
`src/__tests__/config.spec.js`; sửa `App.vue`, `Header.vue`, `Footer.vue`, `QRCode.vue` (chỉ dòng
`inject`), `main.js` nếu cần.

**Làm gì:**
1. `site.config.js` — export default object:
   ```
   name: 'DLTeam', baseUrl: 'https://dlteam.io.vn', defaultLocale: 'vi', locales: ['vi','en'],
   logo: '/images/logo.svg', email: '<lấy từ trang hiện tại nếu có, nếu không để chuỗi rỗng và ghi vào báo cáo>',
   socials: {}, foundedYear: 2025, ogImage: '/og/default.png' (file chưa có — S8 tạo), themeColor: '#2563eb'
   ```
   Không đoán email: nếu không tìm thấy trong repo thì để `''` và ghi “cần chủ nhân điền”.
2. `nav.config.js` — `{ main: [{ key:'nav.home', to:'/', order:0 }], footer: [{key:'nav.terms', to:'/dieukhoan', order:10}, {key:'nav.privacy', to:'/chinhsach', order:20}] }`.
   Mục công cụ **không** khai báo ở đây (sinh từ registry).
3. `tools.registry.js` — mảng, mỗi mục:
   ```
   { id:'qr', slug:'qr-code', order:10, status:'live', category:'tool', icon:'qr',
     titleKey:'tool.qr.title', descKey:'tool.qr.desc', pageTitleKey:'tool.qr.pageTitle',
     pageDescKey:'tool.qr.pageDesc',
     inputs:[ 'data (string, bắt buộc)', 'type (url|text|email|phone — kiểu ô nhập HTML)', 'contentKind (một trong 14 loại ở qr.options.js)',
              'style (square|dots|rounded|classy|classy-rounded|extra-rounded)', 'color (hex)', 'bg (hex)',
              'logo (url, tuỳ chọn)', 'size (200..1000)', 'format (png|jpg|svg|pdf)' ] }
   { id:'download', slug:'taixuong', order:20, status:'soon', category:'tool', icon:'download',
     titleKey:'tool.download.title', descKey:'tool.download.desc' }
   { id:'docs', slug:'tailieu', order:30, status:'soon', category:'tool', icon:'docs',
     titleKey:'tool.docs.title', descKey:'tool.docs.desc' }
   ```
   `order` là số; thứ tự menu theo `order`. `status` chỉ nhận `live|soon|hidden`.
4. `useNav.js` — `export function useNav()` trả `{ main, footer }`:
   - `main`: các mục `nav.config.main` + các mục registry có `status !== 'hidden'`, sinh
     `{ key: titleKey, to: '/' + slug, order, soon: status === 'soon' }`, sắp theo `order`.
   - `footer`: mục `nav.config.footer` sắp theo `order`.
   - Không áp `localePath` ở đây (S5).
5. `src/features/qr/qr.options.js` — chuyển nguyên mảng `list_create_qr` (14 mục: `name`, `type`,
   `data`, `icon`, `images`) từ `App.vue` sang; thêm `labelKey` cho từng loại
   (`qr.type.url`, `qr.type.text`, ... theo bảng S6) nhưng **chưa** đổi `name` để `QRCode.vue` còn
   chạy. Export `qrTypes`.
6. `App.vue` rút gọn: bỏ mảng menu, bỏ `provide`; chỉ còn `<RouterView/>` (nếu S5 chưa làm layout
   thì giữ import RouterView của vue-router). `provide('list_qr')` **xoá** — sửa `QRCode.vue` dòng
   `const list_create_qr = inject('list_qr')` thành `import { qrTypes as list_create_qr } from '@/features/qr/qr.options.js'`.
   (S6 sẽ đổi tên biến; ở đây chỉ cần bỏ `inject`.)
7. `Header.vue` và `Footer.vue`: đọc menu qua `useNav()` thay cho mảng `link_ref` cục bộ; dùng
   `site.config.name` cho logo; bỏ `link_href_footer` nếu còn trong App.
8. `src/__tests__/config.spec.js` — 4 test:
   - Mọi `key`/`titleKey`/`descKey`/`pageTitleKey`/`pageDescKey`/`labelKey` của nav + registry + qrTypes
     tồn tại trong cả `vi` và `en` (tra bằng chuỗi key có dấu chấm, flatten trước).
   - `id` và `slug` trong registry không trùng; `slug` khớp `^[a-z0-9]+(-[a-z0-9]+)*$`.
   - `slug` không thuộc tập dành riêng: `docs`, `dieukhoan`, `chinhsach`, `bai-viet`, `cong-cu`.
   - `useNav().main` có thứ tự tăng dần theo `order` và chứa mục `qr-code`.

**Gate:**
```
npx vitest run          # ≥ 2 files, ≥ 6 tests pass
npm run build           # thành công
grep -rn "provide(\|inject(" src        # 0 dòng
grep -rn "link_ref\|link_href" src/components src/App.vue  # 0 dòng
```
- Sửa `nav.config.js` thêm 1 mục tạm → test config fail (chứng minh test thật) → xoá mục tạm,
  test pass lại. Ghi lại thao tác này vào báo cáo.
- Bundle không tăng quá 2%.

**Báo cáo:** nội dung 3 file config (hoặc 10 dòng đầu), số test, kết quả thử phá test, email có
tìm thấy hay không.

---

### S5 — Layout, `/:locale/...`, `useLocale`, `.htaccess`

**Vì sao:** 4 view tự bọc Header/Footer nên trang QR thiếu Footer; router không có locale nên
`/qr-code` trực tiếp trả 404 và bản `en` không có URL riêng. Đây là bước sửa lỗi nặng nhất của
site, làm trước khi tách QR để QR tách ra trong môi trường đã đúng.

**Chạm file:** tạo `src/layouts/{DefaultLayout,ToolLayout,NarrowLayout}.vue`,
`src/components/layout/{SiteHeader,SiteFooter,BrandLogo,NavDesktop,NavMobile,LangSwitch,BackToTop}.vue`,
`src/components/ui/{AppIcon,BaseButton,BaseCard,BaseBadge}.vue`, `src/composables/useLocale.js`,
`src/composables/useLocale.js` test, `src/views/ToolView.vue`, `src/views/NotFoundView.vue`,
`src/router/routes.js`; thay `src/router/index.js`; tạo `public/.htaccess`; xoá
`views/{QRCodeView,DownloadView,TailieuView,AboutView,TestView}.vue`, `composables/logo_web.vue`,
`components/Header.vue`, `components/Footer.vue`; sửa `App.vue`, `views/HomeView.vue`.

**Làm gì:**
1. `useLocale.js`:
   - `LOCALE_RE = /^(vi|en)$/`.
   - `useLocale()` trả `{ locale, localePath, switchLocalePath }`:
     - `locale` = `route.params.locale` nếu hợp lệ, ngược lại `site.config.defaultLocale`.
     - `localePath(path)` → `/${locale}/` + path đã bỏ dấu `/` đầu (path `'/'` → `/${locale}/`, `'/'` không trả `//`).
     - `switchLocalePath()` → cùng đường dẫn hiện tại nhưng thay đoạn locale đầu sang locale còn lại.
   - `watch(locale, immediate:true)`: đặt `i18n.global.locale.value = locale`,
     `document.documentElement.lang = locale`. Không ghi localStorage.
2. `router/routes.js` sinh mảng route:
   - `/:locale(vi|en)?/` → `HomeView` (name `home`)
   - Công cụ từ registry: `/:locale(q...)/<slug>` → `ToolView` (name `tool`, `props: { slug }`), chỉ
     với mọi mục registry (kể cả `soon`; `ToolView` tự hiện thông báo "đang phát triển" khi soon).
   - `/:locale/docs` — không có ở v1 (tài liệu là tool `tailieu`), **không** tạo.
   - `/:locale/dieukhoan`, `/:locale/chinhsach` → `LegalView` (S8 mới có nội dung; ở S5 trả trang
     giữ chỗ "Sắp có" — dùng `NarrowLayout`).
   - `/` → `redirect: '/vi'`; `/:locale/:pathMatch(.*)*` → `NotFoundView`; `/vi` không có slash cuối
     tự chuẩn hoá qua route `/:locale` (dùng `strict:false`).
   - `scrollBehavior` trả `{ top: 0 }`.
3. `main.js`: bỏ `createI18n` cục bộ rồi dựng lại dùng `messages` từ `src/i18n`, `locale` lấy từ
   route đầu tiên (đơn giản: đặt `site.config.defaultLocale`, `useLocale` sẽ gán khi router ready).
   Cài `router.isReady()` trước `app.mount('#app')`.
4. Layouts:
   - `DefaultLayout`: `SiteHeader` + `<slot/>` + `SiteFooter` (không `BackToTop` nếu chưa có nút).
   - `ToolLayout`: `SiteHeader` + breadcrumb (`Trang chủ / <tên tool>`) + `<h1>` + `<slot/>` +
     `SiteFooter`.
   - `NarrowLayout`: `SiteHeader` + `<main class="mx-auto max-w-3xl px-6 py-16">` + `<slot/>` + `SiteFooter`.
5. Component layout:
   - `SiteHeader`: sticky; `BrandLogo`; `NavDesktop` (`v-for` mục `useNav().main`, `RouterLink`,
     mục `soon` vẫn trỏ RouteLink, thêm badge nhỏ "Sắp có"); `LangSwitch`; `NavMobile` (hamburger,
     state `open`, đóng khi đổi route: `watch(() => route.fullPath, () => open.value=false)`).
   - `LangSwitch`: hai `RouterLink` `:to="switchLocalePath()"` (một link tới locale kia, hiển thị mã
     locale kia; cộng `hreflang` attr). Không dùng nút, không `setLanguage`.
   - `SiteFooter`: `useNav().footer`, `site.config.name`, `footer.describe`,
     `footer.copyright` với năm `new Date().getFullYear()`.
   - `BrandLogo`: `RouterLink :to="localePath('/')"` + `site.config.logo` (không import từ `src/assets`).
   - `BackToTop`: `window.scrollTo({top:0, behavior:'smooth'})`, nhãn i18n `common.backToTop`
     (thêm key này cả 2 locale: vi "Về đầu trang" / en "Back to top").
   - `AppIcon`: prop `name` ∈ `qr|download|docs|x|facebook|...`; ở S5 chỉ cần `qr|download|docs`, vẽ
     SVG inline; `aria-hidden="true"`.
   - `BaseButton`: prop `as` (`button|a`), `variant` (`primary|secondary|ghost`), `to` (nếu `a` thì
     dùng RouterLink), slot. `BaseCard`, `BaseBadge`: khung viền bo + slot, `BaseBadge` nhận `tone`.
6. `ToolView.vue`: đọc `props.slug` → tìm mục registry; không có → `NotFoundView`. Nếu
   `status==='soon'`: `ToolLayout` + tiêu đề + mô tả + khối "đang phát triển" (`tool.soon.title`,
   `tool.soon.desc` — thêm key, vi "Đang phát triển"/"Công cụ này đang được xây dựng…", en "In
   progress"/"This tool is being built…"). Nếu `slug==='qr-code'`: `ToolLayout` + component QR
   **tạm** (import `QRCodeView`? Không — S6 mới tách: import `@/components/QRCode.vue` trực tiếp, bỏ
   import Header/Footer vì đã có layout. Nếu muốn S5 chưa đụng QRCode.vue thì dùng `<component :is>`).
   Lưu ý bỏ chữ `qrcode_title` `<h1>` bên trong QRCode.vue? Không — S6 mới xử lý; ở S5 chấp nhận
   tiêu đề có thể hiển thị 2 lần, ghi vào báo cáo.
7. `NotFoundView.vue`: `DefaultLayout` + "404" + tiêu đề + 1 câu + nút về `localePath('/')` và
   `mailto:` (nếu `site.config.email` rỗng thì ẩn nút liên hệ). Key mới: `notFound.title`,
   `notFound.desc`, `notFound.home`, `notFound.contact`.
8. `HomeView.vue`: bỏ import Header/Footer, bọc `DefaultLayout`; giữ `Hero` + `Explore` tới S7.
9. `public/.htaccess` — nội dung bắt buộc có 4 phần, theo thứ tự:
   - `RewriteEngine On`, `RewriteBase /`.
   - Chuyển `www` → apex 301: `RewriteCond %{HTTP_HOST} ^www\.dlteam\.io\.vn$ [NC]` →
     `RewriteRule ^(.*)$ https://dlteam.io.vn/$1 [R=301,L]`.
   - Nếu request là file/thư mục có thật (`RewriteCond %{REQUEST_FILENAME} -f` / `-d`) thì dừng
     (`RewriteRule ^ - [L]`).
   - Còn lại rewrite nội bộ về `/index.html` (`RewriteRule . /index.html [L]`) — không dùng `[R]`.
   - Không chặn bằng `Deny`; không thêm rule nào khác.

**Gate:**
```
npx vitest run              # ≥ 3 files, ≥ 12 tests pass (thêm test useLocale/router)
npm run build               # thành công
node -e "..." hoặc grep để in ra 3 dòng: bundle, routes, .htaccess có trong dist
ls dist/.htaccess           # phải có (Vite copy public/* kể cả dotfile; nếu không có → ghi vào báo cáo, chưa bị chặn)
```
Test mới `src/__tests__/locale.spec.js` (vitest, không cần browser):
- `localePath('qr-code')` → `/vi/qr-code`; `localePath('/')` → `/vi/`.
- `switchLocalePath` trên route `/en/qr-code` → `/vi/qr-code`.
- Router resolve: `/vi/qr-code` → name `tool`, params {locale:'vi', slug:'qr-code'};
  `/en/taixuong` → name `tool`; `/fr/qr-code` → không khớp route tool (rơi vào notFound);
  `/` → redirect `/vi`.
- Layout: mount `HomeView` với router ở `/vi/`, assert chỉ có 1 `<header>` và 1 `<footer>`
  (gồm cả trường hợp route tool).

Kiểm bằng mắt (preview): `/vi/qr-code` trực tiếp hiện trang (preview có fallback sẵn); F5 ra trang
QR chứ không 404; nút đổi ngôn ngữ đổi URL `/vi` ↔ `/en` và đổi nội dung; `<html lang>` đổi theo;
trang `/vi/taixuong` hiện "Đang phát triển" chứ không phải 404.

**Gate ngoài môi trường (owner làm, subagent ghi nhận):** upload `dist/` kèm `.htaccess` lên
cPanel; `curl -I https://dlteam.io.vn/vi/qr-code` → 200; `curl -I https://www.dlteam.io.vn/` →
301 tới apex. Nếu chưa upload được thì ghi "chưa xác minh trên hosting thật" vào báo cáo.

**Báo cáo:** cây file mới, số test, output gate, ghi chú 2 tiêu đề QR có hiện trùng không,
`.htaccess` có trong `dist/` không.

---

### S6 — Tách công cụ QR thành `features/qr/`

**Vì sao:** `QRCode.vue` 725 dòng gánh 4 việc: state, form 14 loại, tuỳ biến nâng cao, preview/tải.
`CreateQR.vue` nhân bản một nửa state và còn hardcode `value="dev.ttp"`. Tách ra để thêm kiểu QR,
sửa export hay thêm test đều cục bộ; đồng thời đưa nốt chuỗi hardcode vào locale.

**Chạm file:** tạo `src/features/qr/{QrTool,QrForm,QrPreview}.vue`, `qr.options.js` (đã có từ S4,
bổ sung), `qr.constants.js`; xoá `src/components/QRCode.vue`, `CreateQR.vue`; sửa `ToolView.vue`
(import `QrTool`), thêm `src/__tests__/qr.spec.js`; thêm key i18n mới vào 2 locale.

**Làm gì:**
1. `qr.constants.js`: `SIZE_DEFAULT = 200`, `SIZE_MIN = 200`, `SIZE_MAX = 1000`, `FORMATS =
   ['png','jpg','svg','pdf']`, `DOWNLOAD_NAME = 'dlteam-qr'`, `DEFAULT_COLOR = '#000000'`,
   `DEFAULT_BG = '#ffffff'`.
2. `qr.options.js` (bổ sung so với S4):
   - `qrTypes`: 14 mục từ `list_create_qr`, thay `name` (nhãn hiển thị) bằng `labelKey`:
     `qr.type.url`, `qr.type.text`, `qr.type.email`, `qr.type.phone`, `qr.type.facebook`,
     `qr.type.youtube`, `qr.type.tiktok`, `qr.type.instagram`, `qr.type.zalo`, `qr.type.linkedin`,
     `qr.type.spotify`, `qr.type.x`, `qr.type.discord`, `qr.type.telegram`; giữ nguyên `type`
     (`url|text|email|phone` — kiểu input, xem bảng dưới), `icon`, `images`; đổi `data[0][0].placeholder`
     thành `placeholderKey` (`qr.ph.url`, `qr.ph.text`, `qr.ph.email`, `qr.ph.phone`,
     `qr.ph.social` — 10 mục mạng xã hội dùng chung placeholder). **Giữ giá trị `type` và `icon`
     y như hiện tại** — hành vi tạo QR phụ thuộc vào đó. Sửa lỗi chính tả nhãn "Spotifi" → "Spotify".

     | # | name cũ | type (input HTML) | icon | labelKey |
     |---|---|---|---|---|
     | 1 | Url | url | icon_url.png | qr.type.url |
     | 2 | Text | text | icon_text.png | qr.type.text |
     | 3 | Email | email | icon_email.webp | qr.type.email |
     | 4 | Phone | phone | icon_phone.png | qr.type.phone |
     | 5 | Facebook | text | icon_facebook.png | qr.type.facebook |
     | 6 | Youtube | text | icon_youtube.png | qr.type.youtube |
     | 7 | Tiktok | text | icon_tiktok.avif | qr.type.tiktok |
     | 8 | Instagram | text | icon_instagram.webp | qr.type.instagram |
     | 9 | Zalo | phone | icon_zalo.webp | qr.type.zalo |
     | 10 | Linkedin | text | icon_linkedin.webp | qr.type.linkedin |
     | 11 | Spotifi | text | icon_spotify.png | qr.type.spotify |
     | 12 | X (Twitter) | text | icon_x.png | qr.type.x |
     | 13 | Discord | text | icon_discord.png | qr.type.discord |
     | 14 | Telegram | text | icon_telegram.png | qr.type.telegram |

   - `qrStyles`: 6 mục `{ id, labelKey }` cho `square` → `qr.style.square` ("Cổ điển"/"Classic"),
     `dots` → `qr.style.dots` ("Hiện đại"/"Modern"), `rounded` → `qr.style.rounded` ("Bo góc"/"Rounded"),
     `classy` → `qr.style.classy` ("Giọt nước"/"Classy"), `classy-rounded` →
     `qr.style.classyRounded` ("Giọt bo tròn"/"Classy rounded"), `extra-rounded` →
     `qr.style.extraRounded` ("Bo tròn mạnh"/"Extra rounded").
   - `qrLogoSources`: 3 lựa chọn logo hiện có (radio `ip_image`: `false` → `qr.logo.none`,
     `logo_media` → `qr.logo.media`, `true` → `qr.logo.upload`).
   - `qrTabs`: `[{id:'basic', labelKey:'qr.tab.basic'}, {id:'advanced', labelKey:'qr.tab.advanced'}]`.
3. `QrTool.vue` (state ở đây, con chỉ nhận props/phát event):
   - State: `data` (string, thay `src_url_qr`), `activeType` (id loại), `tab` (`'basic'|'advanced'`),
     `options` gồm `{ style, color, bg, logoImage, size, format }`, `revision` (thay `refKey`).
   - `watch(options, () => revision++, {deep:true})`, `watch(data, () => revision++)`.
   - `computed qrDots` = `{ type: options.style, color: options.color }`; `qrBg` = `{ color: options.bg }`.
   - Truyền props cho `QrForm`: `types=qrTypes`, `activeType`, `data`, `tab`, `options`; event:
     `update:data`, `update:activeType`, `update:tab`, `update:options`.
   - Truyền props cho `QrPreview`: `value=data`, `revision`, `dots=qrDots`, `bg=qrBg`,
     `image=options.logoImage`, `size=options.size`, `format=options.format`, `downloadName=DOWNLOAD_NAME`.
   - Không render HTML trình bày ngoài bọc `<section>`; **không** còn `<h1>` (tiêu đề do `ToolLayout`).
4. `QrForm.vue`: toàn bộ phần nhập liệu, chia 2 panel theo `tab` (`v-show`).
   - Tab cơ bản: lưới 14 thẻ loại (`v-for="type in types"`), ảnh `:src="'/images/' + type.icon"`
     (đổi đường dẫn từ `/public/images/` sang `/images/` — sửa luôn lỗi đường dẫn cũ), `<input>`
     với `:type="currentType.type[0]"`, placeholder từ `t(currentType.placeholderKey)`.
   - Tab nâng cao: giữ nguyên 6 nhóm hiện có (màu QR, màu nền, logo: none/media/upload, kích thước
     number + note, định dạng select). Accordion: nếu S2 đã phải thay bằng `<details>` thì dùng nó.
   - `upload` hình: đọc file bằng `FileReader` (`readAsDataURL`), phát `update:options` với
     `logoImage`; bỏ giới hạn giả `ip_image`/`file_img` kiểu chuỗi.
   - Không icon `daisyui/components/label`; không import gì từ `qrcode-vue3`.
5. `QrPreview.vue`: phần xem trước + tải về.
   - `QRCodeVue3` với `:value`, `:key="revision"`, `:width="size"`, `:height="size"`,
     `:dotsOptions="dots"`, `:backgroundOptions="bg"`, `:image="image || false"`, `:download="true"`,
     `downloadButton="hidden-download-btn"`, `:fileExt="format"`,
     `:downloadOptions="{ name: downloadName, extension: format }"`.
   - Trước khi có dữ liệu (`value === ''`): hiện `t('qr.empty')`, không render QR.
   - Nút tải: gọi click vào `.hidden-download-btn` trong `$el` (giữ nguyên cơ chế hiện tại — đã
     chạy; không đổi sang canvas.toDataURL vì SVG/PDF đi qua thư viện).
   - Chọn định dạng: giữ select 4 option trong `QrPreview` **hoặc** trong `QrForm` (chọn một, ghi
     vào báo cáo); hiện tại `CreateQR` có select riêng còn `QRCode` cũng có — sau khi gộp phải chỉ
     còn **một** select.
6. Xoá `QRCode.vue`, `CreateQR.vue`, `composables/logo_web.vue` (nếu S5 chưa xoá).
7. Key i18n thêm trong bước này (cả 2 locale, tự viết tiếng Việt/Anh khớp nghĩa):
   - `qr.type.{url,text,email,phone,facebook,youtube,tiktok,instagram,zalo,linkedin,spotify,x,discord,telegram}`
     (ví dụ vi: "Liên kết", "Văn bản", "Email", "Điện thoại", "Facebook", ...; en tương ứng tiếng Anh).
   - `qr.ph.{url,text,email,phone,...}` (placeholder; giữ nội dung cũ làm vi/en gần đúng: URL
     `https://example.com`, text `Nhập văn bản...`/`Enter text...`, các loại khác tùy).
   - `qr.style.{square,dots,rounded,classy,classyRounded,extraRounded}`.
   - `qr.logo.{none,media,upload}`; `qr.format.label`; `qr.size.label`; `qr.colors.label`;
     `qr.colors.bg`; `qr.form.heading`? (chỉ thêm nếu thực sự có chữ hiển thị). Mỗi chữ đang hardcode
     trong 2 component cũ đều phải có key — đếm và ghi vào báo cáo: hiện có 14 chuỗi Việt trong
     QRCode.vue (gồm 6 tên style) + 4 chuỗi trong CreateQR.vue (`QR - Code Trực Tiếp:`, `Định dạng QR:`,
     `Tải về máy của bạn`, `Tải về máy.`) + placeholder `Nhập tại đây`.
8. Xoá `qr.advanced.heading`? Không: key đó ("Sáng tạo QR Code") dùng cho tiêu đề panel nâng cao,
   giữ dùng.
9. `src/__tests__/qr.spec.js` — 5 test:
   - `qrTypes.length === 14`; mọi `labelKey`/`placeholderKey` tồn tại 2 locale; 14 id loại đúng tập
     đã liệt kê.
   - `qrStyles.length === 6`; map `id → labelKey` đúng bảng.
   - Mount `QrTool` (stub `QrPreview` và `QRCodeVue3` bằng `global.stubs`) với i18n thật:
     a. 14 thẻ loại hiện ra; b. gõ vào input cập nhật `data` (tìm input, setValue); c. bấm tab
     "Nâng cao" → panel nâng cao hiện (`isVisible()`), panel cơ bản ẩn.
   - `QrPreview` nhận `format='svg'` → props truyền cho `QRCodeVue3` stub có `fileExt === 'svg'`
     (kiểm bằng tìm component stub).

**Gate:**
```
npx vitest run          # ≥ 4 files, ≥ 17 tests pass
npm run build           # thành công; QRCodeView chunk thay bằng QrTool chunk, ghi số
grep -rn "[àáảãạăâđêôơư]" src/features/qr/*.vue | grep -v "<!--" | grep -v "^\s*//"   # 0 dòng chữ Việt hiển thị
grep -rn "dev\.ttp\|/public/images\|inject(" src      # 0 dòng
grep -rn "CreateQR\|components/QRCode" src            # 0 dòng
```
- Số chữ Việt hardcode đếm được: 0.
- So sánh hành vi: lấy bộ tham số cố định (`data='https://dlteam.io.vn'`, `style='dots'`,
  `color='#4facfe'`, `bg='#ffffff'`, `size=300`, `format='svg'`) và chắc chắn URL ảnh QR sinh ra
  vẫn là SVG hợp lệ (một test trong `qr.spec.js` kiểm props truyền cho `QRCodeVue3`). Nếu render
  được trong jsdom: ghi chú; nếu không, chỉ kiểm props.
- Bằng mắt: tạo QR thật, đổi màu, tải PNG và SVG, mở file tải về được.

**Báo cáo:** số dòng 3 component, danh sách key i18n đã thêm, output gate, số test, ảnh chụp/hành
vi đã kiểm tay.

---

### S7 — Trang chủ mới: Hero, ToolCardGrid, ArticleList, ContributeBand

**Vì sao:** trang chủ hiện bán 4 tính năng (1 cái không tồn tại, 1 cái là dịch vụ thiết kế web đã
bỏ) kèm rating bịa; định hướng mới là công cụ + bài viết + đóng góp. Lưới hiện tại viết tay 4 khối
lặp, nên thêm công cụ mới phải sửa HTML.

**Chạm file:** tạo `src/components/sections/{HeroSection,ToolCardGrid,ArticleList,ArticleCard,ContributeBand}.vue`,
`src/components/ui/{SectionHeading,StarRating}.vue` (StarRating chỉ nếu còn chỗ dùng — nếu không,
**không** tạo), `src/content/articles/index.js` + 1 bài mẫu, `src/views/{ArticlesView,ArticleView}.vue`,
`src/__tests__/articles.spec.js`; xoá `src/components/{Hero,Explore}.vue`; sửa `views/HomeView.vue`,
`router/routes.js`, 2 file locale; thêm `public/images/hero.jpg`.

**Làm gì:**
1. `HeroSection.vue` nhận props `{ eyebrow, title, lead, ctaPrimary:{label,to}, ctaSecondary:{label,to}, image, stats? }`.
   Không có `stats` mặc định; **xoá hẳn** khối 2 hàng sao + "4.1/5 … 4k+ users" + logo Google/Forbes
   khỏi template (không truyền số giả). Nếu có props `stats` thì chỉ render khi được truyền.
   Ảnh: `image` bắt buộc dạng `/images/hero.jpg`.
2. `ToolCardGrid.vue`: props `{ tools }` (mặc định `useNav`-style lấy từ registry: mọi mục trừ
   `hidden`). Mỗi thẻ: `AppIcon`, `t(titleKey)`, `t(descKey)`, `RouterLink :to="localePath('/'+slug)"`;
   `soon` hiện `BaseBadge` "Sắp có" (`tool.soon.badge`), thẻ vẫn là link tới `ToolView` (trang đang
   phát triển) — **không** dùng `disabled`.
3. `ArticleList.vue` + `ArticleCard.vue`: props `{ articles, limit=3 }`; thẻ hiện tiêu đề, ngày
   (format `vi-VN`/`en-US` theo locale), tóm tắt, nút đọc; link `localePath('/bai-viet/'+slug)`.
   Trạng thái rỗng: `t('articles.empty')`.
4. `src/content/articles/index.js`: mảng `articles`, mỗi bài
   `{ slug, date: '2026-12-15', tags: ['qr'], title:{vi,en}, summary:{vi,en}, body:{vi,en} }`
   (`body` = chuỗi, các đoạn cách nhau bằng dòng trống; không thêm markdown parser). Một bài mẫu
   `slug:'gioi-thieu-dlteam'`. Thêm hướng dẫn ngắn ở đầu file: thêm bài mới = thêm 1 mục vào mảng.
5. `ArticlesView.vue` (route `/:locale/bai-viet`): `DefaultLayout` + `SectionHeading` + `ArticleList`
   không giới hạn. `ArticleView.vue` (route `/:locale/bai-viet/:slug`): tìm theo slug; không có → nội
   dung `NotFound` (hoặc redirect `NotFoundView`, chọn một). Body render bằng `v-for` các đoạn
   `<p class="mt-4">` (dùng `ProseBlock` nếu tạo — không bắt buộc).
6. `ContributeBand.vue`: tiêu đề + mô tả + 3 nút (`BaseButton`):
   - `mailto:` từ `site.config.email` (nếu rỗng: **ẩn** nút, đừng tạo link chết),
   - link tới `localePath('/chinhsach')`? Không — 3 lối vào theo KT §5.7: gửi công cụ, báo lỗi, góp ý.
     Nếu chưa có form/backend: cả 3 dùng `mailto:` với `?subject=` khác nhau; nếu không có email thì
     ẩn cả khối (và ghi vào báo cáo).
7. `HomeView.vue`:
   `DefaultLayout` → `HeroSection` → `ToolCardGrid` → `ArticleList` (`limit=3`) → `ContributeBand`.
   (Thứ tự này cố định; không chèn khối nào khác ở S7.)
8. Xoá `Hero.vue`, `Explore.vue`; xoá key `hero.rating`, `home.tools.*` cũ đã thay (key
   `explore_*` đã đổi ở S3: `home.tools.eyebrow/title/lead` vẫn dùng cho `SectionHeading` của
   ToolCardGrid — giữ). Xoá key không còn dùng: `hero.rating`.
9. Câu chữ mới (vi/en) — chủ nhân có thể sửa trước khi giao, subagent dùng đúng các chuỗi này:

   | Key | vi | en |
   |---|---|---|
   | `hero.eyebrow` | Khám phá | Discover |
   | `hero.title` | Công cụ và kiến thức mở cho người làm công nghệ | Open tools and practical knowledge for builders |
   | `hero.lead` | Tạo mã QR, đọc bài viết kỹ thuật, thử công cụ mới và đóng góp công cụ của riêng bạn — miễn phí, không cần đăng ký. | Generate QR codes, read technical notes, try new tools, and contribute your own — free, no sign-up. |
   | `hero.ctaPrimary` | Dùng công cụ | Browse tools |
   | `hero.ctaSecondary` | Đọc bài viết | Read articles |
   | `home.tools.eyebrow` | Công cụ | Tools |
   | `home.tools.title` | Bộ công cụ miễn phí | Free toolset |
   | `home.tools.lead` | Mọi công cụ đang có tại DLTeam, mở cho cả người dùng lẫn agent. | Everything live at DLTeam — open to people and agents alike. |
   | `home.articles.eyebrow` | Ghi chép | Notes |
   | `home.articles.title` | Bài viết mới | Latest articles |
   | `home.articles.lead` | Hướng dẫn ngắn, ghi chú kỹ thuật và cách chúng tôi làm. | Short guides, technical notes and how we build. |
   | `articles.empty` | Chưa có bài viết nào. | No articles yet. |
   | `articles.readMore` | Đọc bài | Read more |
   | `home.contribute.title` | Cùng xây DLTeam | Build DLTeam with us |
   | `home.contribute.lead` | Bạn có công cụ hay, hay gặp lỗi cần báo? Đóng góp luôn được chào đón. | Built something useful, or found a bug? Contributions are always welcome. |
   | `home.contribute.sendTool` | Gửi công cụ | Submit a tool |
   | `home.contribute.reportBug` | Báo lỗi | Report a bug |
   | `home.contribute.feedback` | Góp ý | Send feedback |
   | `tool.soon.title` | Đang phát triển | In progress |
   | `tool.soon.desc` | Công cụ này đang được xây dựng và sẽ sớm ra mắt. | This tool is being built and will launch soon. |
   | `tool.soon.badge` | Sắp có | Soon |
   | `common.backToTop` | Về đầu trang | Back to top |

   Và sửa 2 chuỗi cũ có nhắc "thiết kế web" cho khớp định hướng:
   - `footer.describe`: vi `Nền tảng chia sẻ công cụ và kiến thức khoa học công nghệ — mở cho cả người dùng và agent.`
     / en `A platform for tools and science-technology knowledge — open to people and agents alike.`
   - `hero.lead` đã thay ở trên (nên chuỗi cũ trong `hero_describe`/`explore_describe` bị thay hoàn toàn;
     đừng để lại chữ "web design" / "thiết kế website" ở bất kỳ key nào — grep kiểm).
10. Ảnh hero: tải `https://res.cloudinary.com/dgljegch/image/upload/v1762525707/3746732_fksa35.jpg`
    về `public/images/hero.jpg` (dùng `curl -L -o`), rồi trỏ props `image="/images/hero.jpg"`. Nếu
    tải lỗi → giữ URL Cloudinary tạm, ghi "chưa tải được ảnh" vào báo cáo.
11. `src/__tests__/articles.spec.js` — 4 test: mọi bài có đủ `title/summary/body` cả 2 locale và
    không rỗng; slug duy nhất, khớp regex; `date` dạng `YYYY-MM-DD` và parse được; `ArticleList` với
    1 bài render 1 thẻ + tiêu đề đúng locale.

**Gate:**
```
npx vitest run          # ≥ 5 files, ≥ 21 tests pass
npm run build           # thành công; index chunk không tăng quá 25 KB so với sau S6
grep -rnE "4\.1|4\.8|4k\+|4\.5k\+|Forbes|Google" src --include=*.vue   # 0 dòng
grep -rn "Thiết kế website\|web design\|explore.desgin" src        # 0 dòng
grep -rn "cloudinary" src                                          # 0 dòng
```
- Trang chủ có đúng 4 khối theo thứ tự Hero → Tools → Articles → Contribute; không còn 2 khối
  sao/rating.
- Thêm tạm 1 mục registry (`status:'soon'`, slug `thu-nghiem`) → trang chủ tự có thẻ thứ 4; xoá
  mục đó sau khi kiểm. Ghi lại kết quả.

**Báo cáo:** output gate, số test, ảnh chụp nếu có, ghi chú về email (có/không có → khối
Contribute hiển thị hay ẩn).

---

### S8 — Lớp máy đọc: SEO, sitemap, llms.txt, robots, JSON-LD, trang pháp lý

**Vì sao:** hiện không có `sitemap.xml`, `llms.txt`; `robots.txt` do Cloudflare quản lý và chặn
GPTBot/ClaudeBot (đối nghịch mục tiêu agent đọc được); mỗi view tự viết meta tiếng Việt; `og:image`
là icon Instagram 622 KB đường dẫn tương đối. Agent và Google đều không có gì để đọc.

**Chạm file:** tạo `src/composables/useSeo.js`, `useToolMeta.js`, `scripts/gen-static.mjs`,
`public/robots.txt`, `public/og/default.png` (ảnh 1200×630 — nếu không tạo được ảnh, dùng ảnh SVG/PNG
tạm từ logo và ghi rõ), `src/views/LegalView.vue`, `src/content/pages/{dieukhoan,chinhsach}.js`,
`src/__tests__/seo.spec.js`; sửa `package.json` (thêm script `build` chạy `vite build && node scripts/gen-static.mjs`),
`router/routes.js`, `views/HomeView.vue`, `ToolView.vue`, `ArticlesView.vue`, `ArticleView.vue`,
`NotFoundView.vue`, `i18n` (key meta), `index.html` (meta mặc định + `og:image` tuyệt đối).

**Làm gì:**
1. `useSeo({ title, description, path, image, locale, type, jsonLd })` dùng `@vueuse/head`:
   - `title`, `meta description`; `og:title/description/url/type/image` với image **tuyệt đối**
     (`site.config.baseUrl + image`), `og:site_name`, `twitter:card=summary_large_image`.
   - `link rel=canonical` = `baseUrl + localePath(path)`; `link rel=alternate hreflang=vi|en|x-default`
     (x-default → `/vi/...`).
   - JSON-LD: `WebSite` ở trang chủ; `WebApplication` ở trang tool; `Article` ở bài viết;
     `BreadcrumbList` ở tool/article; `FAQPage` chỉ khi trang có FAQ (S8 chưa có → không).
   - Đồng thời đặt `<html lang>` (useLocale đã làm; useSeo không lặp lại việc này).
2. `useToolMeta(slug)` lấy mục registry → `useSeo` với `pageTitleKey`/`pageDescKey` (nếu thiếu thì
   fallback `titleKey`/`descKey`), `path = '/' + slug`, `type='website'`. `ToolView` gọi hook này.
3. `useSeo` ở `HomeView` (key `meta.home.title/desc`), `ArticlesView` (`meta.articles.*`),
   `ArticleView` (title/summary của bài), `LegalView` (`meta.legal.*`). Xoá toàn bộ `useHead({...})`
   viết tay khỏi các view cũ nếu còn.
4. Key meta mới (cả 2 locale): `meta.home.{title,desc}`, `meta.articles.{title,desc}`,
   `meta.legal.terms.{title,desc}`, `meta.legal.privacy.{title,desc}`, `meta.notFound.{title,desc}`.
   Nội dung lấy theo định hướng mới (không nhắc thiết kế web), viết gọn 1 câu ≤ 160 ký tự.
5. `src/content/pages/{dieukhoan,chinhsach}.js`: mỗi file export `{ title:{vi,en}, updated:'2026-12-15',
   sections:[{heading:{vi,en}, paragraphs:{vi,en}}] }` với 4–6 mục tối thiểu:
   - Điều khoản: phạm vi dịch vụ (công cụ miễn phí, không bảo đảm), dữ liệu người dùng (xử lý phía
     trình duyệt, không lưu), giới hạn trách nhiệm, thay đổi điều khoản, liên hệ.
   - Chính sách bảo mật: dữ liệu thu (không thu), cookie/localStorage (chỉ lưu lựa chọn ngôn ngữ —
     nếu S5 bỏ localStorage thì ghi "không dùng"), đo lường (chưa có analytics — ghi "chưa bật"),
     quyền của bạn, liên hệ.
   Đây là **bản nháp kỹ thuật**, không phải tư vấn pháp lý; ghi câu đó vào đầu trang (key
   `legal.draftNote`: vi "Bản nháp, chưa được rà soát pháp lý." / en "Draft, not legally reviewed.").
6. `LegalView.vue`: `NarrowLayout`, nhận `props.doc`, render tiêu đề, `updated`, các section
   (heading + đoạn), `legal.draftNote`. Route `/vi/dieukhoan` → doc dieukhoan, `/vi/chinhsach` → doc
   chinhsach.
7. `scripts/gen-static.mjs` (Node ESM, không thêm dependency, đọc `src/config/site.config.js`?
   Không — file đó dùng ESM export default, script có thể `import` trực tiếp nếu không dùng alias
   `@`; nếu vướng alias thì copy dữ liệu tối thiểu qua một `scripts/site-meta.json` — chọn cách
   đơn giản nhất và ghi vào báo cáo):
   - Sinh `dist/sitemap.xml`: mỗi URL có `loc`, `lastmod` (ngày build), `changefreq`, `priority`;
     gồm: home ×2 locale, mỗi registry tool ×2, legal ×2, `bai-viet` ×2, mỗi bài ×2, và `xhtml:link`
     alternate cho từng cặp locale + `x-default`.
   - Sinh `dist/llms.txt`: tiêu đề `# DLTeam`, 1 đoạn mô tả, mục `## Tools` với mỗi tool: tên, mô
     tả, URL `/vi/<slug>`, và với `qr` thêm mô tả tham số từ `inputs`; mục `## Articles` liệt kê bài;
     mục `## Notes` ghi "nội dung chỉ đọc, không yêu cầu đăng nhập".
   - Sinh `dist/robots.txt`? Không — `public/robots.txt` là file tĩnh, copy nguyên qua Vite. Nội dung:
     ```
     User-agent: *
     Allow: /
     Disallow: /api/
     # Cho phép bot đọc nội dung khi người dùng yêu cầu (search + retrieval)
     User-agent: GPTBot
     Allow: /
     User-agent: ClaudeBot
     Allow: /
     User-agent: Google-Extended
     Allow: /
     User-agent: PerplexityBot
     Allow: /
     Sitemap: https://dlteam.io.vn/sitemap.xml
     ```
     (Cloudflare có thể ghi đè: xem mục Blockers — chủ nhân phải tắt "Managed robots.txt" trong
     dashboard Cloudflare. Subagent chỉ tạo file, không thao tác dashboard.)
   - Script phải fail (exit 1) nếu thiếu `dist/` hoặc registry rỗng — không sinh file rỗng.
8. `src/__tests__/seo.spec.js` (4 test, không cần browser):
   - `sitemap` sinh từ hàm thuần (tách hàm `buildSitemap(baseUrl, entries)` vào
     `scripts/lib/static.mjs` để test được): chứa `/vi/` và `/en/`, chứa `/vi/qr-code`, có
     `xhtml:link` cho cặp vi/en; số URL ≥ 12.
   - `buildLlmsTxt(entries)` chứa chuỗi `# DLTeam`, chứa `qr-code` và mô tả tham số `data`.
   - `robots.txt` (đọc file tĩnh) chứa `Sitemap:` và **không** có `Disallow: /` cho `GPTBot`/`ClaudeBot`.
   - `useSeo` (mount 1 component tối giản dùng hook) → `document.title` đúng, có
     `link[rel=canonical]` tuyệt đối, có 2 `link[rel=alternate][hreflang]`.

**Gate:**
```
npm run build                                        # vite build + gen-static đều chạy
npx vitest run                                       # ≥ 6 files, ≥ 25 tests pass
ls dist/sitemap.xml dist/llms.txt dist/robots.txt     # có đủ
grep -c "<url>" dist/sitemap.xml                      # ≥ 12
grep -c "xhtml:link" dist/sitemap.xml                 # ≥ 12
grep -c "GPTBot" dist/robots.txt                      # ≥ 1
grep -n "og:image" dist/index.html                     # thấy URL bắt đầu https://dlteam.io.vn
head -20 dist/llms.txt
```
Kiểm bằng mắt (preview, hoặc đọc file): mở `/vi/dieukhoan` có nội dung; `/vi/bai-viet/abc` (không
tồn tại) ra trang 404 thương hiệu; trang chủ trong HTML head có `canonical` và 2 `hreflang`.

**Báo cáo:** output gate, danh sách URL trong sitemap, 20 dòng đầu `llms.txt`, xác nhận
`og:image` tuyệt đối và kích thước ảnh.

---

### S9 — Kiểm thử tổng hợp & bàn giao

**Vì sao:** các bước trước kiểm từng phần; bước này kiểm chéo: bảng "đổi một chỗ" của KT §8 có
đúng không, có sót chuỗi hardcode, có sót dependency không.

**Làm gì (không sửa tính năng, chỉ sửa lỗi phát hiện được):**
1. `npm ci` từ lock → `npm run build` → `npx vitest run` → `npm ls flowbite preline` (rỗng).
2. Chạy 5 phép thử "đổi một chỗ" bằng cách sửa thử rồi hoàn nguyên, mỗi lần ghi kết quả:
   - Đổi `site.config.name` → header, footer, `<title>` đổi.
   - Đổi `site.config.defaultLocale` = `'en'` (tạm) → `/` chuyển `/en` (nếu không phải sửa chỗ khác).
   - Thêm 1 mục `nav.config.footer` mới (kèm key 2 locale) → footer có link mới, header không đổi.
   - Đổi `qr.constants.SIZE_DEFAULT` = 300 → preview mặc định 300.
   - Xoá 1 key khỏi `en.json` → `npx vitest run` **fail** (test i18n bắt được).
   Ghi rõ phép thử nào fail → đó là lỗi cần sửa trong bước này.
3. Rà sót cuối bằng grep:
   ```
   grep -rnE 'href="/' src | grep -vE 'href="/(vi|en)(/|")' # 0 dòng (không còn href nội bộ thiếu locale)
   grep -rn "provide(\|inject(" src             # 0 dòng
   grep -rn "flowbite\|preline" src index.html package.json  # 0 dòng
   grep -rn "/public/" src index.html           # 0 dòng
   grep -rn "TODO\|FIXME" src                   # 0 hoặc liệt kê
   grep -rn "ln\b\|console\.log" src            # liệt kê, bỏ console.log thừa trong QR
   ```
4. Kiểm tra dung lượng cuối: ghi lại bundle size, số module, thời gian build.
5. Đối chiếu KT §8 (13 dòng "đổi một chỗ") với thực tế: dòng nào chưa đạt → ghi vào báo cáo, không
   tự sửa ngoài phạm vi.

**Gate:** build thành công; test xanh; 5 phép thử ở mục 2 đều đạt (hoặc nêu rõ cái không đạt và
lý do); các grep ở mục 3 cho kết quả như ghi chú.

**Báo cáo (một file `docs/BAO-CAO-THI-CONG.md` hoặc trả trong câu trả lời):** bảng 11 bước
với ✓/✗, số đo bundle trước/sau, số test, danh sách việc còn lại (blockers), và **một dòng
`deviations:`** nói chỗ nào làm khác đặc tả và vì sao.

---

### S10 — Phản biện chéo: hai subagent độc lập, chỉ chấp thuận khi cả hai đồng thuận

**Vì sao:** S1–S9 do cùng một người làm và cùng một người viết gate, nên lỗi mang tính hệ thống
(gate đo sai chỗ, test tự chứng minh, bất biến bị vi phạm mà không ai kiểm) sẽ không tự lộ. Hai
subagent đọc cùng một diff theo hai lăng kính khác nhau, phản biện lẫn nhau, và **chỉ khi cả hai
cùng chấp thuận** thì bản bàn giao mới được coi là đạt. Đây là bước chặn cuối trước khi trình chủ
nhân.

**Điều kiện vào:** S0–S9 xong; toàn bộ gate xanh; đã có `docs/BAO-CAO-THI-CONG.md`; người nhận
(parent) đã tự chạy lại `npm run build` và `npx vitest run`.

**Phạm vi review:** `git diff 370560a -- . ':(exclude)docs'` cộng các file chưa được track (trừ
`docs/`). Thay đổi trong `docs/` không tính là đối tượng phản biện.

**Đóng băng repo:** từ lúc giao S10 tới lúc có kết luận, không ai sửa file trong repo. Mọi thử
nghiệm cần sửa (5 phép thử "đổi một chỗ" ở S9 mục 2) phải làm trên bản sao ngoài repo:
```
rsync -a --exclude node_modules --exclude .git ./ /root/work/review-scratch/
ln -s "$PWD/node_modules" /root/work/review-scratch/node_modules
```
(không sửa working tree; không dùng `git stash`/`checkout` để "thử").

**Bước 1 — parent chụp bằng chứng nền (trước khi giao child):**

| Việc | Lệnh | Lưu vào |
|---|---|---|
| Diff toàn bộ | `git diff --stat 370560a -- . ':(exclude)docs'` | `docs/review/diff-stat.txt` |
| Danh sách file | `git diff --name-status 370560a -- . ':(exclude)docs'` | `docs/review/files.txt` |
| Build | `npm ci && npm run build` (ghi 3 số bundle + thời gian) | `docs/review/build.txt` |
| Test | `npx vitest run 2>&1 \| tail -5` | `docs/review/tests.txt` |
| Trạng thái | `git status --short` | `docs/review/status.txt` |

**Bước 2 — giao hai subagent song song, không biết nhau (vòng 1, mù):** dùng nguyên văn Brief A
và Brief B ở cuối mục này. Không gửi báo cáo của child này cho child kia ở vòng 1; không cho child
đọc `docs/review/` của vòng sau. Cả hai: chỉ đọc và chạy lệnh (ghi ra ngoài repo), **không sửa file
trong repo**, không commit, không cài thêm gói.

- **A — đối chiếu đặc tả & kiến trúc:** từng bước S1–S9, mọi mục "Làm gì" và "Gate" đã làm chưa;
  từng bất biến §3 và quyết định L1–L9 có bị vi phạm không; file bị sửa ngoài phạm vi bước; các
  chỗ route/locale/i18n/config/layout mâu thuẫn KT; những chỗ đặc tả mơ hồ buộc phải chọn.
- **B — kiểm thử & bằng chứng:** tự chạy lại mọi lệnh gate S1–S9 và dán nguyên output; soi từng
  test file (assert có kiểm hành vi thật không, có `skip`/`todo`/assert luôn đúng không); chạy lại
  5 phép thử "đổi một chỗ" trên bản sao; so số đo bundle/test với bảng §10; tìm gate có thể pass giả
  (grep sai pattern, file không tồn tại bị bỏ qua, sửa mã mà test không đỏ).

**Bước 3 — phản biện chéo (vòng 2):** parent gom findings của A và của B thành hai danh sách
(giữ id, ẩn tên nguồn) rồi gửi chéo: danh sách của A → cho B, danh sách của B → cho A. Mỗi child
phải trả lời **từng finding**: `agree` hoặc `disagree`, kèm bằng chứng do chính nó tự chạy
(`file:line` hoặc lệnh + output); được phép thêm finding mới. `agree` không có bằng chứng bị coi là
chưa trả lời.

**Bước 4 — phân xử (parent):** tự kiểm từng finding bằng lệnh/file, **không** dựa vào ý kiến của
child, rồi đánh dấu `accepted` / `rejected` kèm lý do. Finding `accepted` mức blocking/major →
parent tự sửa code (không giao child sửa), chạy lại gate của bước bị ảnh hưởng + toàn bộ test, rồi
mở vòng review mới (tối đa **2 vòng sửa**). Hết 2 vòng mà vẫn không đồng thuận → dừng, báo chủ
nhân kèm hai báo cáo và bảng phân xử, **không tự quyết**.

**Định nghĩa mức và điều kiện chấp thuận:**

| Mức | Nghĩa | Ví dụ |
|---|---|---|
| `blocking` | Vi phạm bất biến §3 hoặc quyết định L1–L9; gate fail; test giả; thêm dependency; hardcode chuỗi hiển thị; sửa file ngoài phạm vi bước | `src/components/Hero.vue` còn `4.1/5`; `href="/qr-code"` thiếu locale |
| `major` | Lệch đặc tả nhưng không phá bất biến; phải nêu rõ mới được chấp nhận | key i18n đặt tên khác bảng nhưng nhất quán |
| `minor` | Đề xuất cải tiến; không chặn | đặt tên biến, thứ tự import |

- Một child ghi `APPROVE` khi: 0 `blocking` và 0 `major` chưa xử lý trong các finding của **cả hai**
  bên (sau khi đã đọc chéo). Ghi `BLOCK` nếu còn ≥ 1 `blocking` hoặc `major` chưa xử lý.
- **S10 = CHẤP THUẬN** chỉ khi: cả A và B cùng `APPROVE` sau vòng phản biện, và không còn finding
  nào bị bác mà parent chưa phán xử. Mọi trường hợp khác = **CHƯA CHẤP THUẬN**.
- Chống đồng thuận giả: parent chỉ tính một lời `agree`/`APPROVE` khi có bằng chứng child tự chạy
  (dán output). Thiếu output → coi như chưa đồng thuận.

**Output bắt buộc:** `docs/review/BAO-CAO-PHAN-BIEN.md` gồm 6 phần:
1. Bằng chứng nền của parent (5 file trong `docs/review/` + số đo).
2. Báo cáo A (nguyên văn, kể cả kết luận APPROVE/BLOCK).
3. Báo cáo B (nguyên văn).
4. Bảng finding: `id | nguồn (A/B) | mức | mô tả | bằng chứng | chấp nhận/bác | xử lý (file/sửa gì)`.
5. Bảng đồng thuận: `finding | A (agree/disagree) | B (agree/disagree) | parent` + kết luận
   **CHẤP THUẬN / CHƯA CHẤP THUẬN** + số vòng review đã chạy.
6. Kết quả 5 phép thử "đổi một chỗ" do B chạy độc lập.

**Gate S10:**
```
ls docs/review/BAO-CAO-PHAN-BIEN.md                      # tồn tại, đủ 6 phần
grep -c "APPROVE" docs/review/BAO-CAO-PHAN-BIEN.md        # ≥ 2 (A và B) nếu CHẤP THUẬN
npx vitest run                                            # xanh, ≥ 25 tests
npm run build                                             # thành công
git status --short                                        # chỉ docs/ và docs/review/ (và file parent đã sửa theo finding)
git diff --name-only 370560a -- src | wc -l               # không tăng so với trước S10 nếu không có finding accepted
```
- Parent đã **tự chạy lại** build, test và các grep bất biến §3 sau cùng — không tin lời child.
- Kết luận trong file phải ghi rõ `CHẤP THUẬN` hoặc `CHƯA CHẤP THUẬN`; nếu `CHƯA` thì nêu finding
  chặn và việc cần chủ nhân quyết.

**Brief A (dùng nguyên văn):**
```
Vai trò: phản biện A — đối chiếu đặc tả & kiến trúc. Không sửa file trong repo,
không commit, không cài thêm gói. Mọi thứ cần ghi chỉ ghi ra ngoài repo.

Đọc: docs/DAC-TA-THI-CONG.md (đặc tả thi công), docs/CAU-TRUC-WEBSITE.md (kiến trúc),
docs/BAO-CAO-THI-CONG.md, diff `git diff 370560a -- . ':(exclude)docs'`,
và docs/review/{diff-stat,files,build,tests,status}.txt.

Kiểm:
1. Từng bước S1–S9: mọi mục "Làm gì" và mọi dòng "Gate" đã được thực hiện chưa; chỉ rõ thiếu/sai.
2. Bất biến §3 (1–8) và quyết định L1–L9: có vi phạm ở đâu (file:line).
3. File nào bị sửa ngoài phạm vi của bước tương ứng (đối chiếu §5 bảng hành động theo file).
4. Route/locale/i18n/config/layout có chỗ nào mâu thuẫn KT không.
5. Chỗ đặc tả mơ hồ buộc người làm phải tự chọn; ghi lại chỗ đó.

Mỗi finding: id, severity (blocking|major|minor), mô tả 1 câu, bằng chứng (file:line hoặc
lệnh + output), đề xuất sửa.

Trả về markdown: bảng finding; kết luận APPROVE hoặc BLOCK (theo định nghĩa ở S10);
một dòng cuối `deviations: ...`.
```

**Brief B (dùng nguyên văn):**
```
Vai trò: phản biện B — kiểm thử & bằng chứng. Không sửa file trong repo, không commit,
không cài thêm gói. Thử nghiệm cần sửa thì làm trên bản sao ngoài repo:
rsync -a --exclude node_modules --exclude .git /root/work/DLTeam/ /root/work/review-scratch/
ln -s /root/work/DLTeam/node_modules /root/work/review-scratch/node_modules

Đọc: docs/DAC-TA-THI-CONG.md §3, §6 (gate S1–S9), §10; mọi file test trong src/.

Làm:
1. Tự chạy lại từng lệnh gate của S1–S9, dán nguyên output (không tóm tắt).
2. Soi từng test file: assert có kiểm hành vi thật không; có skip/todo/assert luôn đúng không;
   test có bị sửa cho khớp code thay vì kiểm code không.
3. Chạy lại 5 phép thử "đổi một chỗ" ở S9 mục 2 trên bản sao, ghi kết quả từng phép, hoàn nguyên.
4. So số đo bundle/test với bảng §10 và số đo baseline §4.
5. Tìm gate có thể pass giả: grep pattern sai, file không tồn tại bị bỏ qua, sửa mã mà test không đỏ,
   thay đổi chỉ nằm trong docs/ nhưng được tính là đã làm.

Mỗi finding: id, severity (blocking|major|minor), mô tả 1 câu, bằng chứng (lệnh + output),
đề xuất sửa.

Trả về markdown: bảng finding; bảng 5 phép thử; kết luận APPROVE hoặc BLOCK (theo định nghĩa
ở S10); một dòng cuối `deviations: ...`.
```

---

## 7. Quy tắc cho subagent

Mỗi lần giao **một bước**. Brief gửi kèm: số bước, đoạn “Vì sao / Chạm file / Làm gì / Gate” của
bước đó, và các mục 1, 3, 7 (quyết định, bất biến, quy tắc) của tài liệu này.
Bước **S10** là ngoại lệ: parent gửi **hai** subagent (Brief A, Brief B ở S10), cả hai chỉ đọc và
chạy lệnh, tuyệt đối không sửa file trong repo; parent giữ quyền sửa code theo finding được
`accepted`.

Subagent **phải**:

- Chỉ sửa file thuộc bước được giao. Thấy việc ngoài phạm vi cần làm → ghi vào báo cáo, không làm.
- Tự chạy gate bằng lệnh thật, dán nguyên output (không tóm tắt lại “pass”).
- Ghi một dòng `deviations:` cuối báo cáo: chỗ nào làm khác đặc tả, chỗ nào đặc tả mơ hồ phải tự
  chọn. Không có gì khác → `deviations: none`.
- Báo cáo danh sách file đã tạo/sửa/xoá kèm số dòng mỗi file (`git diff --stat`).
- Gặp gate fail: sửa code, không hạ ngưỡng. Nếu thật sự bất khả thi → dừng, ghi rõ ngưỡng nào và
  vì sao, không tự chọn ngưỡng khác.

Subagent **không được**:

- Commit, push, mở PR, tạo branch (người nhận tự làm sau khi review).
- Thêm dependency npm mới, đổi phiên bản dependency đang có, thêm CSS/JS từ CDN.
- Sửa chuỗi bản dịch, viết lại câu chữ ngoài bảng ở S7; thêm/bớt key ngoài danh sách đã nêu.
- Đổi màu, font, bố cục, thêm animation, “cải tiến” ngoài đặc tả.
- Đổi logic tạo QR, thư viện `qrcode-vue3`, tên file tải về, hay cấu trúc `dotsOptions`.
- Xoá/bỏ qua test, hoặc sửa assertion của test đang xanh (chỉ được sửa đường dẫn import khi đặc
  tả yêu cầu).
- Xoá file ngoài danh sách XOÁ trong bước.

---

## 8. Rủi ro và cách chặn

| Rủi ro | Cơ chế | Chặn |
|---|---|---|
| Bỏ Flowbite làm form QR mất style | 17 chỗ dùng token `text-body`, 6 `text-heading`... | Bảng thay lớp ở S2 mục 5 + kiểm bằng mắt |
| Bỏ Flowbite làm tab Nâng cao không mở | JS Flowbite là thứ bật/tắt panel, `tab_active` chỉ đổi state | S2 mục 9: tab bằng state Vue; kiểm bằng mắt |
| Accordion nâng cao dùng radio + CSS Flowbite | CSS bị bỏ theo thư viện | S2 gate: nếu vỡ thì thay `<details>`; ghi lại |
| Xoá Page404 làm fail build | `DownloadView`/`TailieuView` import nó (đã gặp trong probe) | S2 mục 6 sửa 2 view cùng bước |
| `localePath` sai → mọi link lệch | Một nguồn duy nhất; test route + locale | `useLocale` là chỗ duy nhất; test S5 |
| Link nội bộ thiếu `/vi` sau S5 | Chuỗi hardcode cũ | Bất biến 3; grep ở S9 |
| Test i18n đỏ giả sau khi đổi cấu trúc JSON | Test flatten đệ quy, không hardcode key | Viết test theo cây, không theo tên key |
| `hreflang` sai khi canonical khác | Sinh cả hai từ cùng `localePath` | Test S8 |
| Cloudflare ghi đè `robots.txt` | Bản "Managed robots.txt" của CF đang bật | Blockers #1; sau deploy phải `curl` xem file mình còn không |
| URL chia sẻ QR mang dữ liệu nhạy cảm | `?data=` nằm trong log/referrer | Vẫn làm (đã chốt), không log query; ghi chú ở S8 document |
| Bundle tăng do thêm `content/articles` | Nội dung trong bundle | Với 1–3 bài thì không đáng kể; SSG (Đợt 6) sẽ tách |

---

## 9. Blockers (chưa làm được ở môi trường hiện tại)

| # | Việc | Vì sao chặn | Cách gỡ (ai làm) |
|---|---|---|---|
| B1 | Xác minh `.htaccess` trên hosting thật | Sandbox không có Apache; `vite preview` tự có fallback nên không chứng minh được rule | Chủ nhân upload `dist/` lên cPanel rồi `curl -I /vi/qr-code` (S5 gate ngoài) |
| B2 | Tắt Cloudflare "Managed robots.txt" | robots.txt hiện do Cloudflare sinh, sẽ ghi đè file tĩnh | Chủ nhân tắt trong dashboard Cloudflare trước khi deploy S8 |
| B3 | Kiểm tra bằng mắt / e2e | `~/.cache/ms-playwright` rỗng, không có Chromium | Chủ nhân mở `npm run preview`, hoặc cài Chromium (`npx playwright install chromium`) nếu muốn e2e |
| B4 | Email liên hệ | Repo không có email; khối Contribute cần `mailto:` | Chủ nhân điền `site.config.email` (S4 ghi `''`, S7 ẩn nút nếu rỗng) |
| B5 | Ảnh OG 1200×630 và ảnh hero thật | Không có asset thiết kế; ảnh hero hiện là hình minh hoạ mẫu còn chữ "Lorem Ipsum" | Chủ nhân cấp asset; S7/S8 dùng tạm và ghi rõ |
| B6 | Nội dung bài viết | Mới có 1 bài mẫu | Chủ nhân viết hoặc giao mình soạn nháp |
| B7 | Backend/MCP, `openapi.json` | Chưa có backend | Ngoài phạm vi 11 bước; bàn sau S10 |

---

## 10. Bảng tổng hợp gate để người nhận đối chiếu

| Bước | Test (file/tests) | Bundle index JS | Ghi chú |
|---|---|---|---|
| Baseline | 1 / 1 | 607.13 KB | đo 15/12/2026 |
| S1 | 1 / 2 | ≤ 1% tăng | |
| S2 | 1 / 2 | **≤ 280 KB** (probe 266.35) | CSS ≤ 80 KB (probe 78.49) |
| S3 | 1 / 2 | không đổi | |
| S4 | ≥ 2 / ≥ 6 | +≤2% | |
| S5 | ≥ 3 / ≥ 12 | +≤5% | .htaccess phải có trong `dist/` |
| S6 | ≥ 4 / ≥ 17 | chunk QrTool thay QRCodeView | |
| S7 | ≥ 5 / ≥ 21 | +≤25 KB | |
| S8 | ≥ 6 / ≥ 25 | không kiểm | sitemap ≥ 12 URL |
| S9 | như S8, tất cả xanh | ghi lại | không sửa tính năng |
| S10 | như S9 (≥ 6 / ≥ 25) | ghi lại | hai subagent phản biện; cần cả hai `APPROVE`; có `docs/review/BAO-CAO-PHAN-BIEN.md` |

Cách kiểm số test: `npx vitest run 2>&1 | tail -5` — đọc dòng `Test Files` và `Tests`.

---

## 11. Việc để sau S10 (không trộn vào các bước trên)

1. Backend + `/mcp` + `openapi.json` (dùng `inputs` đã có trong registry).
2. Chuyển SSG (Astro) — KT Đợt 6.
3. Nội dung thật: bài viết, tài liệu, công cụ tải video (hiện `soon`).
4. Analytics không cookie (Umami/Plausible/Cloudflare Web Analytics) + Search Console.
5. Ảnh OG riêng cho từng công cụ; ảnh hero thật.
6. e2e Playwright khi có Chromium; thêm CI.
7. Rà soát pháp lý hai trang điều khoản/chính sách (hiện là bản nháp kỹ thuật).
