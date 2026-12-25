# Phản biện B — VÒNG 3 (vòng xác nhận cuối, S10)

Repo: `/root/work/DLTeam` (commit gốc `370560a`, thay đổi trong working tree). Không sửa file trong repo, không commit, không cài gói. Chỉ chạy `npx vitest run`, `npm run build` (ghi `dist/`, gitignored) và lệnh đọc. 5 phép thử "đổi một chỗ" + 2 probe N1/tour chạy trên bản sao `/root/work/review-scratch3` (rsync + symlink `node_modules`), đã hoàn nguyên từng file sau mỗi phép thử; `git status --short | wc -l` trước và sau = 63.

## 1. Bằng chứng nền tự chạy

```
$ cd /root/work/DLTeam && npx vitest run
 ✓ src/__tests__/qr.spec.js (10 tests) 4070ms
 ✓ src/__tests__/locale.spec.js (11 tests) 1502ms
 ✓ src/__tests__/seo.spec.js (5 tests) 670ms
 ✓ src/__tests__/articles.spec.js (4 tests) 607ms
 ✓ src/__tests__/i18n.spec.js (2 tests) 101ms
 ✓ src/__tests__/config.spec.js (5 tests) 50ms
 ✓ src/__tests__/htaccess.spec.js (3 tests) 18ms
 ✓ src/__tests__/tokens.spec.js (2 tests) 24ms
 Test Files  8 passed (8)
      Tests  42 passed (42)
(không có Vue warn, không skip/todo/.only)
```

```
$ cd /root/work/DLTeam && npm run build
Found 1 warning while optimizing generated CSS:
  ^-- Unknown at rule: @property        # từ CSS daisyUI, không phải lỗi build
✓ 153 modules transformed.
dist/index.html                         1.38 kB
dist/assets/ToolView-Df551N3H.css       2.52 kB
dist/assets/index-Dk6FSEia.css         70.41 kB   (70,413 B)
dist/assets/ToolView-B6nC4MYU.js      154.29 kB
dist/assets/index-BkaAtp63.js         191.72 kB   (191,715 B)
✓ built in 11.74s (lần đầu 16.61s)
gen-static: 16 URL → dist/sitemap.xml
```

Gate bundle: `index-*.js` **191,715 B ≤ 280 KB**; CSS **70,413 B ≤ 80 KB**; `dist/sitemap.xml` 16 `<url>` / 48 `xhtml:link`; `dist/.htaccess` 759 B; `dist/` có `robots.txt`, `llms.txt`, `og/`; `v-onboarding@2.12.4` còn nguyên (`package.json:24` `^2.9.0`).

## 2. Kiểm N1 và B-12..B-15

| Mục | Trạng thái | Bằng chứng tự kiểm |
|---|---|---|
| **N1** (major, A) — token không hiệu lực | **CLOSED** | `src/styles/tokens.css:1-15`: đủ token tiền tố `--dt-*` (`--dt-color-primary`, `--dt-color-primary-hover`, `--dt-color-text/muted/border/surface`, `--dt-radius*`, `--dt-font-sans`), không còn `--color-primary` trần (test `tokens.spec.js:17` kiểm). `src/assets/main.css:1` `@import "../styles/tokens.css"`, `:6-8` `body { font-family: var(--dt-font-sans) }`. `grep -rn "var(--dt-" src` = 17 dòng / 14 file (gồm `main.css` + 13 component; vd `BaseButton.vue:26-28`, `BrandLogo.vue:11`, `HeroSection.vue:41`, `SectionHeading.vue:20`, `NavDesktop.vue:26`, `ToolLayout.vue:24`, `ToolCardGrid.vue:46`, `BackToTop.vue:14`, `BaseBadge.vue:14`, `QrForm.vue:110`, `QrPreview.vue:64`, `ToolView.vue:25`, `NotFoundView.vue:32`). Build CSS thật: `--dt-color-primary:#2563eb` và `background-color:var(--dt-color-primary)` / hover `var(--dt-color-primary-hover)` / `font-family:var(--dt-font-sans)` có trong `dist/assets/index-*.css`; daisyUI chỉ còn `--color-primary:oklch(...)` riêng, không ghi đè `--dt-*`. Probe đổi `--dt-color-primary` → `#ff0000` trên bản sao, build lại: CSS ra `--dt-color-primary:red` và class nền vẫn `background-color:var(--dt-color-primary)` → đổi 1 chỗ trong `tokens.css` đổi màu thật. Tồn dư bo góc: xem B-16 (minor). |
| **B-12** (minor) — tài liệu mâu thuẫn | **CLOSED** | `docs/BAO-CAO-THI-CONG.md:91` §6 dòng 4 đã là "✓ đã đạt (sau vòng sửa 2)"; `:20` S10 8/42; `:26-31` số đo 191.72 KB / 70.41 KB / 8 file 42 test; `:141` deviations (a)(b)(d) đã chú thích "đã khôi phục"/"đã sửa"/"đã đạt"; `grep -n "Không có src/styles" docs/BAO-CAO-THI-CONG.md` = 0. KT `docs/CAU-TRUC-WEBSITE.md:350` ghi rõ "**Không có route `/docs` ở v1**"; `:344` `/:locale/bai-viet` → `ArticlesView`. Các số 30 test còn lại nằm trong §3/§4 ghi rõ là output lịch sử bước S9, không mâu thuẫn. |
| **B-13** (minor) — tokens chưa tiêu thụ | **CLOSED (phần màu + font)** | Xem N1 ở trên; `tokens.spec.js:19-31` kiểm `main.css` dùng `var(--dt-font-sans)` và `BaseButton/ToolCardGrid/BaseBadge` dùng `var(--dt-`. Còn tồn dư token bo góc/màu phụ chưa tiêu thụ → B-16 (minor). |
| **B-14** (minor) — comment lỗi thời | **CLOSED** | `src/views/NotFoundView.vue:13-14` đã sửa thành "noindex nên useSeo không phát canonical/hreflang"; `src/features/qr/QrTool.vue:40` đã sửa "Mọi nơi mount QrTool (kể cả unit test) đều đã cài router". `grep -rn "Giữ canonical\|không cài router" src` = 0 dòng. |
| **B-15** (minor) — test tour chỉ stub | **CLOSED** | `src/__tests__/qr.spec.js:223-259`: mount `QrTool` với stub `VOnboardingWrapper` khai báo `props.steps/options`, assert `findAllComponents({name:'VOnboardingWrapper'})` = 2, `props('steps')` dài 6 và 8, và loop `document.querySelector('.step_coban_1..6')`, `.step_nangcao_1..7` khác null. Chạy thật pass (qr.spec 10/10). Kiểm chống test giả: xoá `step_nangcao_7` khỏi `QrPreview.vue:64` trên bản sao → test fail đúng `AssertionError: thiếu .step_nangcao_7`; hoàn nguyên xong pass lại. |

## 3. 5 phép thử "đổi một chỗ" (B tự chạy lại trên `/root/work/review-scratch3`)

| # | Phép thử | Kết quả | Output tự chạy |
|---|---|---|---|
| i | `siteConfig.name = 'DLTeamX'` | ✅ | `PROBE_HEADER_HAS true` / `PROBE_FOOTER_HAS true` / `PROBE_TITLE DLTeamX – Công cụ và kiến thức khoa học công nghệ`; `Tests 1 passed` |
| ii | `siteConfig.defaultLocale = 'en'` | ✅ | `PROBE_REDIRECT_PATH /en`; `Tests 1 passed` |
| iii | thêm `nav.config.footer { key:'nav.test', to:'/test', order:30 }` + key `nav.test` 2 locale | ✅ | `PROBE_MAIN_HAS_TEST false` / `PROBE_FOOTER_HAS_TEST true`; `Tests 1 passed` |
| iv | `qr.constants.SIZE_DEFAULT = 300` | ✅ | `PROBE_PREVIEW_SIZE 300` (prop `size` của `QrPreview`); `Tests 1 passed` |
| v | xoá `meta.home.desc` khỏi `en.json` | ✅ fail đúng | `Test Files 1 failed (1)` / `Tests 1 failed | 1 passed (2)` tại `i18n.spec.js` (`expect(viKeys).toEqual(enKeys)`) |
| — | Hoàn nguyên | ✅ | từng file `cp` lại từ repo sau mỗi phép; không còn `zz-probe.spec.js` |

Probe bổ sung cho N1: đổi `tokens.css` (`--dt-color-primary: #ff0000`, `--dt-radius-xl: 3rem`) → build trên bản sao: `--dt-color-primary:red` có trong CSS, rule nền dùng `var(--dt-color-primary)` (1 rule), `font-family:var(--dt-font-sans)` (1 rule), nhưng `var(--dt-radius-xl)` = **0** lần (chỉ có khai báo `--dt-radius-xl:3rem` trong `:root`).

## 4. Finding mới (vòng 3)

| ID | Mức | Mô tả | Bằng chứng | Đề xuất |
|---|---|---|---|---|
| B-16 | minor | Token bo góc và các màu phụ (`--dt-radius-sm/--dt-radius/--dt-radius-lg/--dt-radius-xl`, `--dt-color-text/muted/border/surface`) được khai báo nhưng **0 nơi tiêu thụ**, nên đổi `--dt-radius-xl` không đổi bo góc UI; KT §8 dòng 4 đang ghi "màu, bo góc, font" như thể đã đủ cả 3. | `grep -rn "var(--dt-" src` không có dòng `radius` nào (0/17); 32 chỗ `rounded-lg/xl/...` vẫn hardcode (`grep` .vue); build CSS: `var(--dt-radius-xl)` = 0, chỉ có khai báo `:root`. | Nối `rounded-*` vào token (vd `rounded-[var(--dt-radius-lg)]` hoặc `@theme`) hoặc sửa ghi chú KT dòng 91/deviations nói rõ bo góc chưa nối token. |
| B-17 | minor | `tokens.spec.js` là test chuỗi tĩnh: không assert `main.css` có `@import "../styles/tokens.css"` và không kiểm CSS build; nếu xoá dòng `@import` thì 42 test vẫn xanh trong khi token mất tác dụng. | `src/__tests__/tokens.spec.js:19-31` chỉ kiểm `main.css` chứa `var(--dt-font-sans)` và 3 component chứa `var(--dt-`; không có assert `@import`/`tokens.css`. | Thêm `expect(main).toContain('@import "../styles/tokens.css"')` (và/hoặc assert build CSS chứa `--dt-color-primary`). |

Ghi chú không chặn: cảnh báo build `Unknown at rule: @property` đến từ CSS daisyUI (không phải lỗi, build vẫn thành công); typo `hover:bg-blue-900S` ở `QrPreview.vue:64` có từ bản gốc `370560a:src/components/QRCode.vue:429,632`, đã ghi trong deviations (f); các class `blue-*` còn lại cũng đã liệt kê ở deviations (f).

## 5. Kết luận

**APPROVE** — 0 `blocking`, 0 `major` chưa xử lý sau khi kiểm lại: N1 đã đóng thực chất (token `--dt-*` được tiêu thụ, build CSS xác nhận đổi màu/font bằng 1 file; probe đổi token ra `red`), B-12..B-15 đã đóng (tài liệu nhất quán, comment đúng hành vi, test tour thật và fail đúng khi xoá class). Test 8 file / 42 test pass thật, không skip/todo, không Vue warn; build 11.74s (153 module), `index-*.js` 191,715 B ≤ 280 KB, CSS 70,413 B ≤ 80 KB, sitemap 16 URL / 48 `xhtml:link`, `.htaccess` có trong `dist/`; 5/5 phép thử "đổi một chỗ" đạt (v fail đúng). Còn 2 minor mới B-16, B-17 (không chặn) và các minor đã defer A8/A11/A16/A18/A20/B-01/B-02/B-03.

deviations: không sửa file trong repo/không commit/không cài gói (chỉ `npm run build` ghi `dist/` gitignored); 5 phép thử + 2 probe chạy trên `/root/work/review-scratch3` và đã hoàn nguyên; tồn dư minor: token bo góc/màu phụ chưa tiêu thụ (B-16), `tokens.spec.js` chưa kiểm `@import`/CSS build (B-17), cảnh báo CSS `@property` của daisyUI và typo `hover:bg-blue-900S` có từ bản gốc (đã ghi deviations (f)).
