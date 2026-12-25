# Báo cáo thi công DLTeam — S0 đến S10

Ngày báo cáo: 16/12/2026. Phạm vi: 11 bước S0–S10 theo `docs/DAC-TA-THI-CONG.md` §6, đã qua 2 vòng sửa sau phản biện chéo S10.
Số đo lấy từ lần chạy thật trong repo `/root/work/DLTeam`.

## 1. Bảng trạng thái 11 bước

| Bước | Nội dung | Trạng thái | Test (file/tests) | Ghi chú |
|---|---|---|---|---|
| S0 | Baseline | ✓ | 1 / 1 | index JS 607.13 KB, CSS 96.91 KB, build 15.58s |
| S1 | Xoá code chết, route rác; test i18n | ✓ | 1 / 2 | gate xanh, bundle không tăng |
| S2 | Gỡ Flowbite/Preline/CDN, token CSS, tab/menu Vue | ✓ | 1 / 2 | index JS về ≤ 280 KB (probe 266.35) |
| S3 | i18n sang `src/i18n/locales/` | ✓ | 1 / 2 | key lồng nhau, 2 locale khớp |
| S4 | 4 nguồn sự thật + `useNav` | ✓ | 2 / 6 | `provide`/`inject` config đã bỏ |
| S5 | Layout, `/:locale/...`, `.htaccess` | ✓ | 3 / 12 | `dist/.htaccess` có sau build |
| S6 | Tách công cụ QR `features/qr/` | ✓ | 4 / 17 | chunk `ToolView` thay `QRCodeView` |
| S7 | Trang chủ mới (Hero/Tools/Articles/Contribute) | ✓ | 5 / 21 | 1 bài mẫu, không còn rating giả |
| S8 | SEO, sitemap, llms.txt, robots, JSON-LD, legal | ✓ | 6 / 25 | sitemap 16 URL / 48 `xhtml:link` |
| S9 | Kiểm thử tổng hợp & bàn giao | ✓ | 6 / 30 | 5 phép thử đạt sau 3 lỗi đã sửa |
| S10 | Phản biện chéo 2 subagent + 2 vòng sửa | ✓ | 8 / 42 | vòng 2 xong: tokens có hiệu lực, test tour, tài liệu nhất quán |

## 2. Số đo bundle / test trước – sau

| Hạng mục | Baseline (§4) | Trước sửa S9 | Sau S9 | Sau S10 (vòng sửa 2) |
|---|---|---|---|---|
| `dist/assets/index-*.js` | 607.13 KB | 187.63 KB | **188.04 KB** (188,036 B; gzip 69.97 KB) | **191.72 KB** (191,715 B; gzip 70.96 KB) |
| `dist/assets/index-*.css` | 96.91 KB | 67.36 KB | 67.36 KB (gzip 11.79 KB) | **70.41 KB** (70,413 B; tăng nhẹ do utility `var(--dt-*)` + font-family) |
| Chunk công cụ | `QRCodeView` 97.33 KB | `ToolView` 92.21 KB | `ToolView` 92.20 KB (gzip 31.54 KB) | `ToolView` 154.29 KB (gzip 53.39 KB, gồm `v-onboarding` đã khôi phục) |
| Số module (vite) | — | 92 | 92 | — |
| Thời gian `vite build` | 15.58s | 10.33s | **10.36s** (`npm run build` cả `gen-static`: 13.2s) | 11.78s |
| Test | 1 file / 1 test | 6 file / 30 test | **6 file / 30 test** | **8 file / 42 test** |

Artifact trong `dist/`sau build: `.htaccess`, `sitemap.xml` (16 URL, 48 `xhtml:link`), `llms.txt`, `robots.txt`, `og/default.png`.

## 3. Gate S9 — output các lệnh

```
$ npm ci --no-audit --no-fund
added 416 packages in 17s

$ npm run build | tail -4
✓ built in 10.36s
gen-static: 16 URL → dist/sitemap.xml
gen-static: ví dụ https://dlteam.io.vn/vi/qr-code → dist/llms.txt

$ npx vitest run | tail -4
      Tests  30 passed (30)
   Start at  08:40:51
   Duration  26.66s (transform 1.98s, setup 0ms, collect 3.73s, tests 4.39s, environment 13.07s, prepare 1.77s)
(đủ dòng: Test Files  6 passed (6))

$ ls -l dist/assets/index-*.js
-rw-r--r-- 1 root root 188036 Dec 16 08:39 dist/assets/index-CsDwOfQk.js
-rw-r--r-- 1 root root   1572 Dec 16 08:39 dist/assets/index-DONfTYva.js

$ npm ls flowbite preline
vue_dlteam@0.0.0 /root/work/DLTeam
└── (empty)
```

## 4. 5 phép thử "đổi một chỗ" (sửa thử → chạy → hoàn nguyên)

| # | Phép thử | Kết quả | Bằng chứng / xử lý |
|---|---|---|---|
| i | `site.config.name = 'DLTeamX'` → header, footer, `<title>` | ✓ (sau khi sửa 1 lỗi) | Lần đầu: header/footer đổi, `<title>` vẫn `DLTeam – ...` (do chuỗi meta.* trong locale chứa tên cũ). Đã sửa `src/i18n/index.js`: thay tên thương hiệu trong message bằng `siteConfig.name`. Chạy lại: header `DLTeamX`, footer `DLTeamX`, title `DLTeamX – Công cụ và kiến thức khoa học công nghệ`. Đã hoàn nguyên. |
| ii | `site.config.defaultLocale = 'en'` → `/` chuyển `/en` | ✓ (sau khi sửa 1 lỗi) | Lần đầu: `/` ra `/vi` vì `routes.js` dùng `DEFAULT_LOCALE` từ `i18n/index.js`. Đã sửa `src/router/routes.js` dùng `siteConfig.defaultLocale`. Chạy lại: `PROBE_LOCALE_PATH=/en`. Đã hoàn nguyên. |
| iii | Thêm mục `nav.config.footer` (`{ key:'nav.test', to:'/test', order:30 }`) + key `nav.test` trong vi/en | ✓ | `PROBE_NAV_HAS_NEW_IN_HEADER=false`, `PROBE_NAV_HAS_NEW_IN_FOOTER=true`. Đã hoàn nguyên nav.config + 2 locale. |
| iv | `qr.constants.SIZE_DEFAULT = 300` → preview mặc định 300 | ✓ | `QrPreview` nhận prop `size=300` khi mount `QrTool`. Đã hoàn nguyên. |
| v | Xoá `meta.home.desc` khỏi `en.json` → `npx vitest run` fail | ✓ | `Test Files  1 failed | 5 passed (6)` / `Tests  1 failed | 29 passed (30)` (`i18n.spec.js` bắt lệch key). Đã khôi phục, chạy lại xanh 30/30. |

Ghi chú: sau khi hoàn nguyên, `diff` xác nhận `site.config.js`, `nav.config.js`, `qr.constants.js`, `vi.json`, `en.json` trở về đúng bản gốc.

## 5. Rà soát bằng grep (S9 mục 3)

| Lệnh | Kết quả |
|---|---|
| `grep -rnE 'href="/' src \| grep -vE 'href="/(vi\|en)(/\|")'` | 0 dòng |
| `grep -rn "provide(\|inject(" src` | 0 dòng (đã sửa `QrTool.vue`: bỏ `inject(routeLocationKey)` → `useRoute()`) |
| `grep -rn "flowbite\|preline" src index.html package.json` | 0 dòng |
| `grep -rn "/public/" src index.html` | 0 dòng |
| `grep -rn "TODO\|FIXME" src` | 0 dòng |
| `grep -rn "ln\b\|console\.log" src` | 0 dòng |

## 6. Đối chiếu KT §8 — 13 dòng "đổi một chỗ"

| # | Muốn đổi gì | Sửa ở đâu (KT §8) | Kết quả | Ghi chú |
|---|---|---|---|---|
| 1 | Tên thương hiệu, domain, email, mạng xã hội | `config/site.config.js` | ⚠ một phần | Header/footer/title runtime đổi theo `name`; `email` dùng ở ContributeBand/NotFound. Còn `index.html` tĩnh hardcode title + `og:image` domain; `socials` khai báo nhưng chưa có UI nào render nên đổi chưa thấy tác dụng. |
| 2 | Thêm/bớt/đổi thứ tự mục menu | `config/nav.config.js` | ✓ | Phép thử (iii) xác nhận. |
| 3 | Thêm công cụ mới | `config/tools.registry.js` + locale | ✓ | Route, menu, ToolCardGrid, sitemap sinh từ registry. |
| 4 | Đổi màu chủ đạo, bo góc, font | `styles/tokens.css` | ✓ đã đạt (sau vòng sửa 2) | `src/styles/tokens.css` khai báo token tiền tố `--dt-*` (màu, bo góc, font), được `src/assets/main.css` import; `body { font-family: var(--dt-font-sans) }`; các component chính dùng `bg-[var(--dt-color-primary)]`, `hover:bg-[var(--dt-color-primary-hover)]`… Không còn bị daisyUI ghi đè. |
| 5 | Đổi chữ trên hero | locale `hero.*` | ✓ | 2 file locale. |
| 6 | Đổi thứ tự khối trên trang chủ | `views/HomeView.vue` | ✓ | 1 file. |
| 7 | Đổi cấu trúc Header/Footer | `components/layout/*` | ✓ | 1 nhóm component layout. |
| 8 | Thêm ngôn ngữ thứ ba | `site.config.locales` + `locales/xx.json` | ✗ chưa đạt | Còn hardcode `vi|en` ở `useLocale.js` (`LOCALE_RE`), `router/routes.js`, `i18n/index.js` (import + `messages`), `scripts/gen-static.mjs` (`readMessages`), `LangSwitch.vue` → sửa nhiều hơn 2 file. |
| 9 | Đổi cách chọn ngôn ngữ (localStorage → URL) | `composables/useLocale.js` + `LangSwitch` | ✓ | Hiện chọn theo URL, không dùng localStorage. |
| 10 | Đổi ảnh/tiêu đề chia sẻ mạng xã hội | `site.config.ogImage` + `og/` | ⚠ một phần | Runtime `useSeo`/`absoluteImage` đổi theo config; riêng thẻ `og:image` tĩnh trong `index.html` vẫn hardcode URL. |
| 11 | Đổi logic SEO toàn site | `composables/useSeo.js` | ✓ | Canonical/hreflang/og/JSON-LD tập trung ở `useSeo`. |
| 12 | Đổi định dạng/kích thước QR cho phép | `features/qr/qr.constants.js` | ✓ | `FORMATS`, `SIZE_MIN/MAX/DEFAULT` được dùng ở QrTool/QrForm/QrPreview. |
| 13 | Thêm một style QR mới | `features/qr/qr.options.js` + locale | ✓ | Select style render từ `qrStyles`; lưu ý test `qr.spec.js` đang cố định 6 style, thêm style phải cập nhật test. |

## 7. Việc còn lại / blockers (theo §9 đặc tả)

| # | Việc | Trạng thái | Cách gỡ |
|---|---|---|---|
| B1 | Xác minh `.htaccess` trên hosting thật | Chưa xác minh (sandbox không có Apache) | Chủ nhân upload `dist/`, `curl -I /vi/qr-code` và `www → apex 301` |
| B2 | Tắt Cloudflare "Managed robots.txt" | Chờ chủ nhân | Tắt trong dashboard trước deploy |
| B3 | Kiểm bằng mắt / e2e Playwright | Chưa có Chromium | Chủ nhân mở `npm run preview` hoặc cài Chromium |
| B4 | Email liên hệ | Chưa có (`site.config.email = ''`) | Chủ nhân điền email → ContributeBand + nút liên hệ hiện lại |
| B5 | Ảnh OG 1200×630 và ảnh hero thật | Đang dùng asset tạm | Chủ nhân cấp asset thật |
| B6 | Nội dung bài viết | Mới 1 bài mẫu | Chủ nhân viết hoặc giao soạn nháp |
| B7 | Backend/MCP, `openapi.json` | Ngoài phạm vi 11 bước | Làm sau S10 |
| B8 | Redirect 5 đường cũ không locale (`qr-code`, `taixuong`, `tailieu`, `dieukhoan`, `chinhsach`) | Tạm thời: redirect phía client trong `router/routes.js` (không 301) | Khi deploy thật cân nhắc thêm rule 301 trong `.htaccess`; chưa thêm ở vòng này |
| B9 | Minor phản biện S10 còn để sau: A8, A11, A16, A18, A20 | Chưa xử lý (không chặn bàn giao) | Xử lý ở vòng sau nếu cần |

## 8. File tạo / sửa ở S9

- Tạo mới: `docs/BAO-CAO-THI-CONG.md`.
- Sửa lỗi phát hiện trong S9 (không đổi tính năng): `src/router/routes.js` (redirect `/` theo `siteConfig.defaultLocale`), `src/features/qr/QrTool.vue` (bỏ `inject`, dùng `useRoute()`), `src/i18n/index.js` (tên thương hiệu trong message lấy từ `siteConfig.name`).

## 9. Vòng sửa sau phản biện S10 (16/12/2026)

Ghi chú bổ sung theo finding được chấp nhận:

- **Prefill query QR (S8):** `QrTool` đọc `?data=&style=&color=&bg=&size=&format=` một lần lúc mount, kiểm giá trị hợp lệ (hex, style trong registry, kẹp size 200..1000, format trong `FORMATS`) và **không** ghi ngược URL. Có test `qr.spec.js` cho cả trường hợp hợp lệ và giá trị sai.
- **Phép thử phá test S4/S7:** S4 — thêm tạm 1 mục vào `nav.config.js` làm `config.spec.js` fail (thiếu key i18n), xoá mục tạm thì xanh lại. S7 — thêm tạm mục registry `thu-nghiem` (`status:'soon'`) làm trang chủ tự sinh thẻ thứ 4, xoá sau khi kiểm. Cả hai đã hoàn nguyên, không còn dấu vết trong repo.
- **Accordion S2:** Flowbite đã gỡ nên accordion panel nâng cao thay bằng `<details class="collapse collapse-arrow">` của daisyUI (mở/đóng không cần JS ngoài).
- **Vị trí select định dạng S6:** chỉ có một select `#qr_format` (4 định dạng PNG/JPG/SVG/PDF), đặt trong `QrForm.vue` panel Nâng cao; `QrPreview.vue` không có select riêng.
- **Hai tiêu đề QR S5:** S5 từng hiển thị tiêu đề của `ToolLayout` trùng `<h1>` trong `QRCode.vue`; S6 tách sang `QrTool` đã bỏ `<h1>` nên giờ chỉ còn một tiêu đề ở `ToolView`/`ToolLayout`.
- **Vòng sửa S10:** khôi phục tour `v-onboarding` (2 tour cơ bản/nâng cao, nội dung i18n); thêm `src/styles/tokens.css`; `.htaccess` loại trừ `/assets/`, `/images/`, `/og/` khỏi fallback + test `htaccess.spec.js`; link điều khoản trong `QrForm` dùng `RouterLink` có locale; `ContributeBand` luôn render tiêu đề/lead (ẩn nút khi email rỗng); `useNav` dùng key `nav.<id>`; aria-label chuyển vào i18n `common.*`; tab/panel QR khớp `aria-controls`/`id`; `NotFoundView` noindex, bỏ canonical/hreflang; redirect các đường cũ không locale; `index.html` bỏ comment `variants.css`, thêm meta description mặc định; `DEFAULT_LOCALE`/`LOCALES` lấy từ `site.config`, main.js đặt locale theo pathname; bổ sung test QrTool options→props/revision, HomeView đủ 4 khối; cập nhật KT `tokens.css` và route `/bai-viet`.


## 10. Vòng sửa 2 sau phản biện S10 (16/12/2026)

- **F15 (N1/B-13) — token có hiệu lực:** `src/styles/tokens.css` đổi toàn bộ biến sang tiền tố `--dt-` (`--dt-color-primary`, `--dt-color-primary-hover`, `--dt-color-text`, `--dt-color-muted`, `--dt-color-border`, `--dt-color-surface`, `--dt-radius*`, `--dt-font-sans`) để daisyUI không ghi đè; `src/assets/main.css` thêm `body { font-family: var(--dt-font-sans) }`; thay 16 chỗ `blue-600`/`blue-700` trong component bằng `bg-[var(--dt-color-primary)]`, `hover:bg-[var(--dt-color-primary-hover)]`, `text-[var(--dt-color-primary)]`… (giá trị hex giữ nguyên #2563eb / #1d4ed8). Thêm test `src/__tests__/tokens.spec.js` và test tour trong `qr.spec.js`.
- **F16 (N2/B-12):** báo cáo này cập nhật bảng 11 bước, số đo cuối (8 file/42 test, index JS 191.7 KB, CSS 70.4 KB), §6 dòng 4 đã đạt, deviations (a)(b)(d) đã khôi phục/đã sửa; KT `docs/CAU-TRUC-WEBSITE.md` §5.11 bỏ `/:locale/docs` (v1 không có route docs).
- **F17 (B-14):** sửa comment lỗi thời ở `src/views/NotFoundView.vue` (noindex, không phát canonical) và `src/features/qr/QrTool.vue` (test đều cài router).
- **F18 (N4/B-15):** test tour: mount `QrTool` với stub `VOnboardingWrapper` khai báo props; assert 2 wrapper (6 và 8 bước) và đủ class `step_coban_1..6`, `step_nangcao_1..7` trong DOM.
- **F19 (N3):** ghi nhận redirect 5 đường cũ phía client là tạm thời (B8); chưa thêm rule 301 vào `.htaccess`.

deviations: (a) S6 bỏ tour v-onboarding của trang QR và gỡ dependency `v-onboarding` → **đã khôi phục** ở vòng sửa S10 (2 tour, có test); (b) `site.config.email = ''` nên 3 nút SendTool/ReportBug/Feedback đang ẩn → **đã sửa**: ContributeBand luôn render tiêu đề/lead, chỉ ẩn nút; (c) S9 sửa 3 lỗi phát hiện khi chạy phép thử: redirect `/` dùng `siteConfig.defaultLocale`, `QrTool` dùng `useRoute()` thay `inject`, `i18n/index.js` thay tên thương hiệu cũ trong message bằng `siteConfig.name`; (d) KT §8 dòng 4 (tokens.css) → **đã đạt** sau vòng sửa 2 (token `--dt-*` có hiệu lực, font Open Sans dùng qua `var(--dt-font-sans)`); dòng 8 (thêm ngôn ngữ thứ ba cần sửa nhiều hơn 2 file) vẫn chưa đạt, dòng 1 và 10 đạt một phần do `index.html` tĩnh còn hardcode title/og:image và `socials` chưa có UI; (e) ảnh hero và OG hiện là asset tạm (B5); (f) giữ nguyên các class `blue-*` không có token tương ứng để không lệch màu: `src/components/layout/BackToTop.vue:14` (hover:bg-blue-500), `src/components/sections/ToolCardGrid.vue:44` (group-hover:border-blue-300), `src/components/ui/BaseButton.vue:28` (hover:bg-blue-50), `src/features/qr/QrPreview.vue:64` (hover:bg-blue-900S), `src/features/qr/QrForm.vue:106,128,214,233` (focus:ring/border-blue-500), `src/features/qr/QrForm.vue:106,110` (dark:focus:*blue-500, dark:text-blue-500), `src/views/ToolView.vue:25` (bg-blue-50); `src/components/ui/BaseBadge.vue:14` chuyển tone primary sang `bg-[var(--dt-color-primary)]/10 text-[var(--dt-color-primary-hover)]` (tone chưa dùng ở đâu nên không lệch giao diện); (g) minor A8, A11, A16, A18, A20 để sau (B9); (h) redirect 5 đường cũ là tạm thời phía client, chưa có 301 (B8).
