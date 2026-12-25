# Phản biện B — kiểm thử & bằng chứng (S10)

Repo: `/root/work/DLTeam` (nhánh `main`, commit gốc `370560a`, thay đổi trong working tree, không commit).
Đóng băng: không sửa file nào trong repo; chỉ chạy lệnh chỉ-đọc + `npm run build` + `npx vitest run`.
Thử nghiệm sửa code làm trên bản sao `/root/work/review-scratch` (rsync + symlink `node_modules`), đã hoàn nguyên sau từng phép thử.

## 1. Gate S1–S9 — chạy lại và output nguyên văn

Ghi chú: các lệnh lặp lại giữa các bước (`npm run build`, `npx vitest run`) được chạy một lần trên trạng thái hiện tại; các lệnh grep/ls khác chạy đủ theo từng bước. `npm ci` không chạy trong repo (vi phạm đóng băng); chỉ chạy `npm ci --dry-run` trên bản sao (xem mục 4).

### 1.1. Build (dùng cho S1–S9)

```
$ cd /root/work/DLTeam && time npm run build
> vue_dlteam@0.0.0 build
> vite build && node scripts/gen-static.mjs

vite v7.2.7 building client environment for production...
(node:52273) [DEP0205] DeprecationWarning: `module.register()` is deprecated. Use `module.registerHooks()` instead.
(Use `node --trace-deprecation ...` to show where the warning was created)
transforming...
/*! 🌼 daisyUI 5.5.11 */
Found 1 warning while optimizing generated CSS:

│ }
│ @layer base {
│   @property --radialprogress {
┆            ^-- Unknown at rule: @property
┆
│     syntax: "<percentage>";
│     inherits: true;

✓ 92 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                         1.28 kB │ gzip:  0.70 kB
dist/assets/ToolView-48mDvSzL.css       0.11 kB │ gzip:  0.10 kB
dist/assets/index-CYYJqHAt.css         67.36 kB │ gzip: 11.79 kB
dist/assets/ArticlesView-aEjLTosZ.js    0.78 kB │ gzip:  0.46 kB
dist/assets/NotFoundView-HfaxkTmJ.js    1.16 kB │ gzip:  0.64 kB
dist/assets/BaseButton-C6Fd-xOZ.js      1.38 kB │ gzip:  0.74 kB
dist/assets/LegalView-CvY-Psz7.js       1.50 kB │ gzip:  0.86 kB
dist/assets/index-DONfTYva.js           1.57 kB │ gzip:  0.96 kB
dist/assets/ArticleView-BHEI5yqH.js     2.03 kB │ gzip:  1.04 kB
dist/assets/BaseBadge-CJKwmqj7.js       2.47 kB │ gzip:  1.03 kB
dist/assets/ArticleList-BtpPRMSD.js     2.55 kB │ gzip:  1.20 kB
dist/assets/HomeView-BmoHzltA.js        5.23 kB │ gzip:  2.09 kB
dist/assets/useSeo-BXXxEHdl.js          8.09 kB │ gzip:  3.22 kB
dist/assets/ToolView-IgpjOCqe.js       92.20 kB │ gzip: 31.54 kB
dist/assets/index-CsDwOfQk.js         188.04 kB │ gzip: 69.97 kB
✓ built in 10.35s
gen-static: 16 URL → dist/sitemap.xml
gen-static: ví dụ https://dlteam.io.vn/vi/qr-code → dist/llms.txt

real	0m13.156s
user	0m16.605s
sys	0m1.492s
```

### 1.2. Test (dùng cho S1–S9)

```
$ cd /root/work/DLTeam && npx vitest run
(node:52397) [DEP0205] DeprecationWarning: `module.register()` is deprecated. Use `module.registerHooks()` instead.
(Use `node --trace-deprecation ...` to show where the warning was created)

 RUN  v3.2.4 /root/work/DLTeam

stderr | src/__tests__/qr.spec.js > qr S6 > mount QrTool: hiện 14 thẻ loại và gõ input cập nhật data
[Vue warn]: injection "Symbol(route location)" not found. 
  at <QrTool ref="VTU_COMPONENT" > 
  at <VTUROOT>

stderr | src/__tests__/qr.spec.js > qr S6 > mount QrTool: bấm tab Nâng cao thì panel nâng cao hiện, panel cơ bản ẩn
[Vue warn]: injection "Symbol(route location)" not found. 
  at <QrTool ref="VTU_COMPONENT" > 
  at <VTUROOT>

 ✓ src/__tests__/qr.spec.js (7 tests) 2389ms
   ✓ qr S6 > mount QrTool: hiện 14 thẻ loại và gõ input cập nhật data  440ms
   ✓ qr S6 > mount QrTool: bấm tab Nâng cao thì panel nâng cao hiện, panel cơ bản ẩn  909ms
   ✓ qr S6 > mount QrTool với query: prefill data, style, color, bg, size, format và không ghi URL  827ms
 ✓ src/__tests__/locale.spec.js (9 tests) 849ms
   ✓ layout S5 > HomeView ở /vi/ chỉ có 1 header và 1 footer  453ms
 ✓ src/__tests__/articles.spec.js (4 tests) 537ms
   ✓ articles S7 > ArticleList với 1 bài render 1 thẻ với tiêu đề đúng locale  508ms
 ✓ src/__tests__/seo.spec.js (4 tests) 647ms
   ✓ seo S8 > useSeo: đặt title, canonical tuyệt đối, 2 hreflang và og:image tuyệt đối  529ms
 ✓ src/__tests__/i18n.spec.js (2 tests) 67ms
 ✓ src/__tests__/config.spec.js (4 tests) 32ms

 Test Files  6 passed (6)
      Tests  30 passed (30)
   Start at  08:45:13
   Duration  27.54s (transform 1.92s, setup 0ms, collect 3.94s, tests 4.52s, environment 13.46s, prepare 1.91s)
```

### 1.3. Các gate grep/ls còn lại (output nguyên văn)

```
$ grep -rn "AboutView\|TestView\|HelloWorld\|Gioi_thieu\|variants.css\|tailwind.config" src
(0 dòng, exit=1)

$ grep -rn "flowbite\|preline\|tailwindplus" src index.html package.json
(0 dòng, exit=1)

$ grep -rn "data-collapse-toggle\|data-tabs-target\|initFlowbite" src
(0 dòng, exit=1)

$ npm ls flowbite preline 2>&1
vue_dlteam@0.0.0 /root/work/DLTeam
└── (empty)

$ ls -l dist/assets/index-*.js dist/assets/index-*.css dist/assets/ToolView-*.js
-rw-r--r-- 1 root root  92198 Dec 16 08:45 dist/assets/ToolView-IgpjOCqe.js
-rw-r--r-- 1 root root  67358 Dec 16 08:45 dist/assets/index-CYYJqHAt.css
-rw-r--r-- 1 root root 188036 Dec 16 08:45 dist/assets/index-CsDwOfQk.js
-rw-r--r-- 1 root root   1572 Dec 16 08:45 dist/assets/index-DONfTYva.js

$ grep -rn "public/language\|keySeparator" src
(0 dòng, exit=1)

$ grep -rnoE 't\("[a-z_]+[a-z0-9_]*"\)' src
(0 dòng, exit=1)

$ grep -rn "hero\.rating\|nav\.home\|qr\.advanced\.logo\.p11" src/i18n/locales/vi.json
(0 dòng, exit=1)   # xem finding B-02

$ grep -rn "provide(\|inject(" src
(0 dòng, exit=1)

$ grep -rn "link_ref\|link_href" src/components src/App.vue
(0 dòng, exit=1)

$ ls -la dist/.htaccess dist/sitemap.xml dist/llms.txt dist/robots.txt dist/og
-rw-r--r-- 1 root root  598 Dec 16 08:45 dist/.htaccess
-rw-r--r-- 1 root root 1897 Dec 16 08:45 dist/llms.txt
-rw-r--r-- 1 root root  297 Dec 16 08:45 dist/robots.txt
-rw-r--r-- 1 root root 7195 Dec 16 08:45 dist/sitemap.xml
-rw-r--r-- 1 root root 32018 Dec 16 08:45 dist/og/default.png

$ grep -c "<url>" dist/sitemap.xml
16
$ grep -c "xhtml:link" dist/sitemap.xml
48
$ grep -c "GPTBot" dist/robots.txt
1
$ grep -n "og:image" dist/index.html
11:    <meta property="og:image" content="https://dlteam.io.vn/og/default.png" />
12:    <meta property="og:image:width" content="1200" />
13:    <meta property="og:image:height" content="630" />

$ head -20 dist/llms.txt
# DLTeam

Nền tảng chia sẻ công cụ và kiến thức khoa học công nghệ — mở cho cả người dùng và agent.

## Tools

### Trình tạo mã QR dễ dùng

- URL: https://dlteam.io.vn/vi/qr-code
- Mô tả: Chọn loại nội dung (URL, văn bản, Liên hệ, Wi-Fi), tuỳ chỉnh màu sắc và tải về dưới dạng PNG/SVG để in ấn hoặc dùng online. Mã QR rõ nét, tương thích mọi máy quét.
- Tham số:
  - data (string, bắt buộc)
  - type (url|text|email|phone — kiểu ô nhập HTML)
  - contentKind (một trong 14 loại ở qr.options.js)
  - style (square|dots|rounded|classy|classy-rounded|extra-rounded)
  - color (hex)
  - bg (hex)
  - logo (url, tuỳ chọn)
  - size (200..1000)
  - format (png|jpg|svg|pdf)

$ grep -rn "[àáảãạăâđêôơư]" src/features/qr/*.vue | grep -v "<!--" | grep -v "^\s*//"
src/features/qr/QrTool.vue:40:// QrTool còn được mount trong unit test không cài router: useRoute trả undefined, đọc query bỏ qua.
src/features/qr/QrTool.vue:49:// Đọc query lúc mount để prefill (chỉ đọc, không ghi ngược URL).
(2 dòng — xem finding B-03; đều là comment, không phải chuỗi hiển thị)

$ grep -rn "dev\.ttp\|/public/images\|inject(" src
(0 dòng, exit=1)

$ grep -rn "CreateQR\|components/QRCode" src
(0 dòng, exit=1)

$ grep -rnE "4\.1|4\.8|4k\+|4\.5k\+|Forbes|Google" src --include=*.vue
(0 dòng, exit=1)

$ grep -rn "Thiết kế website\|web design\|explore.desgin" src
(0 dòng, exit=1)

$ grep -rn "cloudinary" src
(0 dòng, exit=1)

$ grep -rnE 'href="/' src | grep -vE 'href="/(vi|en)(/|")'
(0 dòng, exit=1)

$ grep -rn "/public/" src index.html
(0 dòng, exit=1)

$ grep -rn "TODO\|FIXME" src
(0 dòng, exit=1)

$ grep -rn "ln\b\|console\.log" src
(0 dòng, exit=1)

$ grep -rn "flowbite\|preline" src index.html package.json
(0 dòng, exit=1)
```

### 1.4. Gate S3 — kiểm tra thực chất key lồng nhau

```
$ node -e "const vi=require('./src/i18n/locales/vi.json'), en=require('./src/i18n/locales/en.json'); const g=(o,p)=>p.split('.').reduce((a,k)=>a&&a[k],o); for (const k of ['nav.home','qr.advanced.logo.p11']) console.log(k, JSON.stringify(g(vi,k)), JSON.stringify(g(en,k)))"
nav.home "Trang Chủ" "Home"
qr.advanced.logo.p11 "Chú ý: Các bị dạng ảnh tải lên PNG, JPEG, WEBP" "Supported formats: PNG, JPEG, WEBP."
```

## 2. Soi từng test file

- Không có `.skip`, `.todo`, `.only`, `xit`, `xdescribe`.
- Không có assert luôn đúng kiểu `expect(true)`; các `toBeTruthy()` đều dùng cho phần tử DOM/key có thể vắng.
- Tất cả 6 file là test mới (không sửa assertion test cũ để khớp code); `HelloWorld.spec.js` bị xoá đúng ngoại lệ ở §3.7.
- `i18n.spec.js` (2): so tập key vi/en sau flatten; kiểm mọi leaf là string non-empty. Thật, chặn thiếu key một phía (đã chứng minh ở phép thử v).
- `config.spec.js` (4): kiểm key nav/registry/qrTypes có trong 2 locale; id/slug không trùng + regex; slug không trùng tập dành riêng; `useNav().main` sort theo order + có `/qr-code`. Thật, nhưng không kiểm `soon`/`hidden`.
- `locale.spec.js` (9): `localePath` 3 trường hợp; `switchLocalePath` từ `/en/qr-code` → `/vi/qr-code`; html lang + i18n locale theo route; router resolve `/vi/qr-code`, `/en/taixuong`, `/fr/qr-code`, redirect `/`; mount HomeView/ToolView đếm đúng 1 header + 1 footer. Thật.
- `qr.spec.js` (7): 14 loại + key 2 locale; 6 style map; mount QrTool thấy 14 `.data-card` + gõ input cập nhật prop `value` của QrPreview; bấm tab Nâng cao `isVisible`; QrPreview truyền props `fileExt/width/height/dotsOptions/backgroundOptions/downloadOptions/image/download` cho QRCodeVue3; 2 test query prefill + clamp. Thật; xem B-07 về khoảng trống kiểm `qrDots`/`qrBg` qua QrTool.
- `articles.spec.js` (4): đủ field 2 locale, slug duy nhất/regex, date parse, ArticleList 1 bài đúng title theo locale. Thật.
- `seo.spec.js` (4): buildSitemap (loc, ≥12 url, ≥12 xhtml:link, đủ vi/en/x-default), buildLlmsTxt (# DLTeam, qr-code, tham số data, URL bài), robots.txt (Sitemap, không Disallow `/` cho 4 bot, có Allow `/`), mount probe `useSeo` (title, canonical tuyệt đối, 3 hreflang, og:image, og:url, JSON-LD). Thật; xem B-08 về phạm vi.

## 3. 5 phép thử "đổi một chỗ" (S9 mục 2) — chạy độc lập trên bản sao

Đã tạo bản sao `/root/work/review-scratch` (rsync + symlink `node_modules`), thêm file probe tạm `src/__tests__/zz-probe.spec.js` (đã xoá sau khi chạy). Mỗi phép thử sửa → chạy → hoàn nguyên từ backup.

| # | Phép thử | Kết quả | Output nguyên văn (rút gọn các dòng chính) |
|---|---|---|---|
| i | `site.config.name = 'DLTeamX'` → header, footer, `<title>` | ✅ ĐẠT | `PROBE_NAME_CONFIG=DLTeamX`, `PROBE_HEADER_HAS=true`, `PROBE_FOOTER_HAS=true`, `PROBE_TITLE=DLTeamX – Công cụ và kiến thức khoa học công nghệ`; `Test Files 1 passed (1)` |
| ii | `site.config.defaultLocale = 'en'` → `/` → `/en` | ✅ ĐẠT | `PROBE_DEFAULT_LOCALE=en`, `PROBE_REDIRECT_PATH=/en`; `Test Files 1 passed (1)` |
| iii | Thêm `nav.config.footer` `{ key:'nav.test', to:'/test', order:30 }` + key `nav.test` cả 2 locale | ✅ ĐẠT | `PROBE_HEADER_HAS_TEST=false`, `PROBE_FOOTER_HAS_TEST=true`; `Test Files 1 passed (1)` |
| iv | `qr.constants.SIZE_DEFAULT = 300` → preview mặc định 300 | ✅ ĐẠT | `PROBE_PREVIEW_SIZE=300`; `Test Files 1 passed (1)` |
| v | Xoá `meta.home.desc` khỏi `en.json` → `npx vitest run` fail | ✅ ĐẠT (fail đúng) | `VITEST_EXIT=1`; `Test Files 1 failed | 5 passed (6)`, `Tests 1 failed | 29 passed (30)`; fail tại `i18n.spec.js:27` `expect(viKeys).toEqual(enKeys)` |
| — | Hoàn nguyên | ✅ | `EN_IDENTICAL`; diff scratch vs repo chỉ còn `probe.mjs` ngoài phạm vi đã kiểm (không có trong repo), mọi file test/config khớp repo |

## 4. So số đo bundle/test với §10 và §4

| Hạng mục | §4 baseline | §10 gate | Đo lại hôm nay | Kết luận |
|---|---|---|---|---|
| Test files/tests | 1 / 1 | S9/S10: ≥6 / ≥25 | 6 / 30 | Đạt; chỉ tăng (trừ HelloWorld được phép xoá) |
| `index-*.js` | 607.13 KB | S2 ≤280 KB; S7 +≤25 KB so S6 | 188.04 KB (188,036 B; gzip 69.97 KB) | Đạt; thấp hơn cả baseline và ngưỡng S2; không kiểm được ngưỡng trung gian S1/S4/S5/S6 do working tree không có lịch sử từng bước |
| `index-*.css` | 96.91 KB | S2 ≤80 KB | 67.36 KB (gzip 11.79 KB) | Đạt |
| Chunk công cụ | QRCodeView 97.33 KB | S6 thay bằng QrTool chunk | ToolView 92.20 KB (gzip 31.54 KB) | Đạt |
| Số module vite | — | ghi lại | 92 | — |
| `vite build` | 15.58s | ghi lại | 10.35s (`npm run build` cả gen-static 13.16s) | Đạt |
| Sitemap | — | ≥12 URL, ≥12 xhtml:link | 16 URL, 48 xhtml:link | Đạt |
| `dist/.htaccess` | — | phải có | có (598 B) | Đạt; nội dung đọc tay khớp 4 phần spec |
| `npm ci` | 501 gói, 31s (§4) | S2/S9 phải chạy lại được | Chưa chạy trong repo (đóng băng). `npm ci --dry-run --no-audit --no-fund` trên bản sao: exit 0 (in `added 40 packages, and changed 376 packages` — dry-run không đáng tin do symlink node_modules) | Chưa xác minh độc lập đầy đủ; dựa vào `docs/review/build.txt` (416 packages) |

## 5. Bảng finding

| id | severity | Mô tả (1 câu) | Bằng chứng (lệnh + output) | Đề xuất sửa |
|---|---|---|---|---|
| B-01 | minor | Gate S3 `grep -rnoE 't\("[a-z_]..."\)'` chỉ bắt nháy kép nên không thể phát hiện key phẳng cũ kiểu `t('header_link_ref_trang_chu')` (code dùng toàn nháy đơn) — gate pass giả. | Trên bản sao, thêm `src/features/qr/ProbeOld.vue` chứa `t('header_link_ref_trang_chu')`; chạy `grep -rnoE 't\("[a-z_]+[a-z0-9_]*"\)' src` → 0 dòng/exit 1; `grep -rn "header_link_ref_trang_chu" src/features/qr/ProbeOld.vue` → `3:const x = t('header_link_ref_trang_chu')`. Trạng thái thật hiện tại đã kiểm bằng script: 66 key `t()` đều tồn tại trong cả vi/en, không còn key phẳng. | Đổi gate thành grep cả `'` và `"` hoặc thêm test/script quét mọi `t('...')` trong `src` đối chiếu flatten locale (fail nếu thiếu key). |
| B-02 | minor | Gate S3 trên `vi.json` không bao giờ khớp vì key đã lồng nhau (không xuất hiện chuỗi `nav.home`/`qr.advanced.logo.p11` literal); output gate rỗng/exit 1 nhưng báo cáo ghi S3 ✓. | `grep -rn "hero\.rating\|nav\.home\|qr\.advanced\.logo\.p11" src/i18n/locales/vi.json` → 0 dòng, exit=1; kiểm thực chất bằng node: `nav.home "Trang Chủ" "Home"`, `qr.advanced.logo.p11 "Chú ý: …" "Supported formats: …"` (hero.rating đã xoá đúng ở S7). | Thay gate bằng lookup lồng nhau (`node -e` hoặc jq) và dán output vào báo cáo bước. |
| B-03 | minor | Gate S6 lọc comment sai (`grep -v "^\s*//"` không khớp vì output `-n` có tiền tố `file:line:`) nên vẫn in 2 dòng comment tiếng Việt, mâu thuẫn báo cáo "0 dòng"; bản thân đó là comment, không phải chuỗi hiển thị. | `grep -rn "[àáảãạăâđêôơư]" src/features/qr/*.vue \| grep -v "<!--" \| grep -v "^\s*//"` → 2 dòng: `QrTool.vue:40:// …`, `QrTool.vue:49:// …`. Lọc đúng: `grep -vE '^[^:]+:[0-9]+:\s*//'` → 0 dòng. | Sửa filter thành `grep -vE '^[^:]+:[0-9]+:\s*//'` hoặc tách bước đếm chuỗi hiển thị khỏi comment. |
| B-04 | minor | Link điều khoản trong form QR là `href="#"` (link chết) và lọt gate S9 `href="/` vì không bắt `href='…'`/`href="#"`. | `src/features/qr/QrForm.vue:107`: `<a href="#" …>{{ t('nav.terms') }}</a>`; `grep -rnE 'href="/' src \| grep -vE 'href="/(vi\|en)(/\|")'` → 0 dòng. Hành vi này có từ bản gốc `QRCode.vue:391` nên không phải hồi quy. | Đổi thành `RouterLink :to="localePath('/dieukhoan')"` (hoặc `<a :href="localePath('/dieukhoan')">`) + mở rộng gate S9 bắt cả `href="#"`/nháy đơn. |
| B-05 | minor | `index.html` còn comment trỏ tới `variants.css` đã xoá; gate S1 chỉ grep trong `src/` nên không thấy. | `index.html:17`: `<!-- <link href="./src/assets/variants.css" rel="stylesheet"> -->`; gate S1 `grep … src` → 0 dòng. | Xoá dòng comment này; mở rộng gate S1 thêm `index.html`. |
| B-06 | minor | Còn 3 `aria-label` tiếng Anh viết cứng không có i18n key ("Menu", "Main", "Breadcrumb"); nếu đọc chặt bất biến §3.1 thì cần key, hiện không test/gate nào kiểm chuỗi tiếng Anh viết cứng. | `grep -rn 'aria-label="[A-Za-z]' src --include=*.vue` → `NavMobile.vue:24 aria-label="Menu"`, `NavDesktop.vue:20 aria-label="Main"`, `ToolLayout.vue:23 aria-label="Breadcrumb"`. | Thêm key i18n (ví dụ `common.menu`, `nav.main`, `common.breadcrumb`) hoặc chấp nhận tường minh trong deviations; thêm grep/test cho chuỗi tiếng Anh. |
| B-07 | minor | Test QR chưa kiểm trực tiếp đường đi `options.style/color/bg` → `qrDots`/`qrBg` của `QrTool` (bất biến §3.6); test QrPreview truyền sẵn object `dots`/`bg` nên chỉ kiểm prop forwarding. | `qr.spec.js:132-159` mount `QrPreview` với `dots:{type:'dots',color:'#4facfe'}`; không có assert nào trên `QrTool` thay đổi style/color rồi đọc `QrPreview` props. Code hiện đúng tại `QrTool.vue:33-34` (`{ type: options.style, color: options.color }`, `{ color: options.bg }`). | Thêm test mount `QrTool` + router, đổi select style/color/bg, assert `QrPreview.props('dots')` = `{type,color}`, `props('bg')` = `{color}`, `revision` tăng. |
| B-08 | minor | Báo cáo thiếu ghi lại 2 phép thử bắt buộc ở gate S4/S7 (thêm tạm mục `nav.config` làm config test fail; thêm tạm registry `thu-nghiem` thấy thẻ thứ 4) — không tìm thấy trong `docs/BAO-CAO-THI-CONG.md`. | `grep -rn "thu-nghiem\|nav\.test\|mục tạm\|config.spec" docs/BAO-CAO-THI-CONG.md` chỉ ra dòng 67/69 (phép thử S9 iii/v), không có kết quả S4/S7. | Bổ sung kết quả 2 phép thử (hoặc chạy lại và ghi output) vào báo cáo bước tương ứng. |
| B-09 | minor | 2 test `qr.spec.js` mount `QrTool` không cài router nên in cảnh báo `[Vue warn]: injection "Symbol(route location)" not found`; test vẫn xanh nhưng che lỗi injection nếu có. | Output vitest mục 1.2, stderr ở 2 test `mount QrTool: hiện 14 thẻ loại…` và `…bấm tab Nâng cao…`. | Mount kèm `createRouter` memory (như 2 test query) hoặc stub `useRoute`. |
| B-10 | minor | S6 có thêm tính năng đọc query prefill (`?data=&style=&color=&bg=&size=&format=`) và 2 test ngoài danh sách 5 test của đặc tả S6, không ghi trong deviations (phù hợp KT dòng 423 nhưng chưa khai báo). | `src/features/qr/QrTool.vue:50-80`; `qr.spec.js:162-211`; `grep -rn "query\|?data=" docs/DAC-TA-THI-CONG.md docs/BAO-CAO-THI-CONG.md` — báo cáo không nhắc tính năng này. | Ghi vào `deviations:` / báo cáo S6 là bổ sung theo KT §? (URL chia sẻ kết quả QR). |
| B-11 | minor | Gate S5 chỉ kiểm `ls dist/.htaccess`, không có test/assert nội dung 4 phần rule; đọc tay thấy đúng nên rủi ro thấp. | `public/.htaccess` có đủ RewriteEngine/RewriteBase, 301 www→apex, `-f`/`-d` dừng, fallback `RewriteRule . /index.html [L]`; không có test nào đọc file này (`grep -rn htaccess src/__tests__` → 0). | Thêm test đọc `public/.htaccess` assert thứ tự/không có `[R]` ở rule fallback/không `Deny`. |

## 6. Kết luận

**APPROVE** — 0 `blocking`, 0 `major`; 30/30 test thật, không skip/todo/assert rỗng; 5/5 phép thử "đổi một chỗ" đạt (phép v fail đúng ở `i18n.spec.js:27`); build thành công, bundle `index-*.js` 188.04 KB (≤280 KB S2, giảm 69% so baseline 607.13 KB), CSS 67.36 KB (≤80 KB), sitemap 16 URL/48 `xhtml:link`, `.htaccess` có trong `dist/`. Các finding đều là minor (pattern gate yếu, khoảng trống test nhỏ, tài liệu/biến thể nhỏ), không chặn.

deviations: (1) Không chạy `npm ci` trong repo do đóng băng — chỉ chạy `npm ci --dry-run` trên bản sao (kết quả không dùng để xác nhận lock 100%); (2) không thể tự đo lại số liệu trung gian từng bước S1–S7 vì working tree không có lịch sử commit trung gian — đối chiếu §10/§4 bằng số đo cuối; (3) output gate S6 có 2 dòng comment tiếng Việt và gate S3 locale grep rỗng như ghi ở B-02/B-03; (4) mọi phép thử sửa code thực hiện trên `/root/work/review-scratch` và đã hoàn nguyên, repo chỉ bị ghi `dist/` bởi `npm run build` được phép.
