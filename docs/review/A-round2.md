# Phản biện A — VÒNG 2 (phản biện chéo, S10)

Repo: `/root/work/DLTeam`, commit gốc `370560a`, thay đổi trong working tree. Chỉ đọc + chạy lệnh; không sửa file trong repo, không commit, không cài gói. Ghi duy nhất ra `/root/work/review/A-round2.md`. Đã tự chạy lại `npx vitest run` và `npm run build` (chỉ ghi `dist/`, gitignored); `git status --porcelain | wc -l` = 63 (khớp trước khi tôi chạy).

Đã đọc: `/root/work/review/A.md`, `/root/work/review/B.md`, `docs/DAC-TA-THI-CONG.md` §1/§3/§6/§10 (S10), `docs/CAU-TRUC-WEBSITE.md`, `docs/BAO-CAO-THI-CONG.md`, `docs/review/*`.

## 0. Bằng chứng nền tôi tự chạy

| Việc | Lệnh | Kết quả |
|---|---|---|
| Test | `npx vitest run` | `Test Files 7 passed (7)` / `Tests 39 passed (39)`; **không còn stderr Vue warn** |
| Build | `npm run build` | `built in 11.97s`; `gen-static: 16 URL`; `index-kBNZX2Yi.js` **191,715 B**, `index-BHRRP80j.css` **67,760 B**, `ToolView-CCZRjOZP.js` 154.21 kB (tăng do v-onboarding) |
| Artifact | `ls -l dist/.htaccess dist/sitemap.xml` | `.htaccess` 759 B; `grep -c "<url>"` = 16 |
| Dependency | `node -e "require('./node_modules/v-onboarding/package.json').version"` | `2.12.4` (KHỚP `package-lock.json:6420-6423`; task ghi 2.12.4, `package.json:24` khai `^2.9.0`) |
| Gate §3 | `grep -rn "provide(\|inject(" src`; `grep -rnE 'href="#"\|href=\x27#\x27' src index.html`; `grep -rnoE "t\(['\"][a-z_]+[a-z0-9_]*['\"]\)" src` | 0 dòng cả ba |
| Step class tour | `grep -rn "step_coban_\|step_nangcao_" src` | đủ `.step_coban_1..6` (QrForm:83,106; QrPreview:38,64; qr.options.js:107-108) và `.step_nangcao_1..7` (QrForm:128,141,172,205,233; QrPreview:38,64) — khớp 6 bước cơ bản / 8 bước nâng cao |
| Token | `grep -rn "var(--" src --include=*.vue --include=*.css \| wc -l` | **0** (xem N1) |

## 1. Kiểm F1–F14 trong code (có thật không)

| Fix | Trạng thái | Bằng chứng file:line |
|---|---|---|
| F1 / A1 | CÓ | `package.json:24` (`"v-onboarding": "^2.9.0"`), `package-lock.json:6420-6423` (2.12.4), `node_modules/v-onboarding` 2.12.4; `src/features/qr/QrTool.vue:5-6` (import + css), `:85-133` (2 wrapper, `tourOptions`, `basicSteps` 6, `advancedSteps` 8, `onMounted` start, `watch(tab)` start), `:159-168` (2 `<VOnboardingWrapper>`); key `qr.tour.labels.{next,prev,finish,skip}` + `qr.tour.basic.1..6` + `qr.tour.adv.1..8` có trong cả `vi.json:85+` và `en.json` (node lookup: `{"next":"Tiếp tục","prev":"Quay lại","finish":"Hoàn tất","skip":"Bỏ qua"}`); stub `VOnboardingWrapper: true` ở `src/__tests__/qr.spec.js:46,205,231`. Hành vi mở tour (mount → cơ bản; chuyển tab advanced → nâng cao) khớp bản gốc `git show 370560a:src/components/QRCode.vue:64-80,702-711` |
| F2 / A2 | CÓ (file) — nhưng xem N1 về hiệu lực | `src/styles/tokens.css:1-13`; `src/assets/main.css:1` (`@import "../styles/tokens.css";`), `:2` tailwind, `:3` `@plugin "daisyui"`, `:4` `@source not`; build CSS 67,760 B và có `--color-primary:#2563eb` trong output |
| F3 / A3+B-11 | CÓ | `public/.htaccess:15-17` (`RewriteCond %{REQUEST_URI} ^/(assets|images|og)/` + `RewriteRule ^ - [L]`); `src/__tests__/htaccess.spec.js:1-31` (3 test: RewriteEngine/www-apex, loại trừ assets/images/og, fallback `[L]` không `R`); test xanh |
| F4 / A4 (B-04) | CÓ | `src/features/qr/QrForm.vue:110` — `RouterLink :to="localePath('/dieukhoan')"`; `grep -rnE 'href="#"' src` → 0 |
| F5 / A5 | CÓ | `src/components/sections/ContributeBand.vue:22-38` — `<section>` luôn render, `v-if="email"` chỉ ở khối nút (`:26`); test `src/__tests__/locale.spec.js:129-143` (`section` = 4, có `#hero/#tools/#articles`) xanh |
| F6 / A6 | CÓ | `src/composables/useNav.js:9` (`key: 'nav.' + tool.id`); `src/__tests__/config.spec.js:66-76`; key `nav.{qr,download,docs}` có ở cả 2 locale (node output `{"home":"Trang Chủ","download":"Tải Xuống","qr":"QR - Code","docs":"Tài Liệu",...}`); thẻ vẫn dùng `titleKey` (`ToolCardGrid.vue:51`) |
| F7 / A9 | CÓ | `src/features/qr/qr.options.js:106-109` (`panelId: 'coban'/'nangcao'`), `QrForm.vue:67` (`:id="item.id + '-tab'"`), `:70` (`:aria-controls="item.panelId"`), `:82` (`id="coban" aria-labelledby="basic-tab"`), `:116` (`id="nangcao" aria-labelledby="advanced-tab"`); test `qr.spec.js:140-149` |
| F8 / A10+B-06 | CÓ | `ToolLayout.vue:23`, `NavDesktop.vue:20`, `NavMobile.vue:24` dùng `t("common.breadcrumb"/"common.mainNav"/"common.menu")`; key tồn tại: `vi.json:234-239` và `en.json` (`{"backToTop":"Back to top","breadcrumb":"Breadcrumb","mainNav":"Main navigation","menu":"Menu"}`); `grep -rn 'aria-label="[A-Za-z]' src --include=*.vue` → 0 |
| F9 / A12 | CÓ | `useSeo.js:46` (`noindex = false`), `:60,66` (thêm `meta robots noindex`), `:75-82` (noindex → `link: []`); `NotFoundView.vue:21-26` (`noindex: true`); test `seo.spec.js:189-218` (đếm `meta[name=robots]` = noindex, canonical falsy, alternate = 0) xanh |
| F10 / A14 | CÓ | `src/router/routes.js:13-16` — 5 slug `qr-code|taixuong|tailieu|dieukhoan|chinhsach` redirect `/${siteConfig.defaultLocale}/${slug}` (lấy từ config, không hardcode `vi`) |
| F11 / A15+B-05 | CÓ | `index.html:8` (meta description), `:17` chỉ còn `<link href="./src/assets/main.css">`; `grep -n variants.css index.html` → 0 |
| F12 / A21+A7 | CÓ | `src/i18n/index.js:19-20` (`DEFAULT_LOCALE = siteConfig.defaultLocale`, `LOCALES = [...siteConfig.locales]`); `src/i18n/instance.js:2,7` (dùng `DEFAULT_LOCALE`); `src/main.js:9-16` (đọc segment đầu pathname, `LOCALES.includes` → set `i18n.global.locale` + `document.lang`) |
| F13 / B-07+B-09 | CÓ | `qr.spec.js:35-51` (`mountQrTool` cài `createRouter` memory → hết warn injection), `:151-163` (đổi `#qr_style/#qr_color/#bg_color`, assert `props('dots')`/`props('bg')`/`revision` tăng); chạy thật: 39/39 xanh, stderr rỗng |
| F14 / docs | CÓ (nhưng chưa nhất quán — xem N2) | `docs/BAO-CAO-THI-CONG.md:119-128` (§9 các mục bổ sung: prefill query, phép thử S4/S7, accordion, select format, 2 tiêu đề, vòng sửa S10); `docs/CAU-TRUC-WEBSITE.md:109,172` (`tokens.css` "đã có trong repo"), `:344,350` (`/:locale/bai-viet`) |

## 2. Trả lời từng finding của A (A1–A21)

| ID | Mức | Trả lời | Trạng thái | Bằng chứng tôi tự kiểm |
|---|---|---|---|---|
| A1 | major | **agree** | **closed** | `package.json:24`, installed 2.12.4, `QrTool.vue:5-6,85-133,159-168`, 2 locale `qr.tour.*`, step class khớp bản gốc `QRCode.vue:64-80,702-711`; build + 39 test xanh |
| A2 | major | **agree** (file tồn tại) — **còn phần chưa đạt, tách thành N1** | **closed về file / mở ở N1** | `tokens.css:1-13`, `main.css:1`; nhưng `grep "var(--" src *.vue *.css` = 0 → xem N1 |
| A3 | major | **agree** | **closed** | `.htaccess:15-17`; `htaccess.spec.js:15-20`; 3 test xanh |
| A4 | major | **agree** | **closed** | `QrForm.vue:110`; `href="#"` grep 0 |
| A5 | major | **agree** | **closed** | `ContributeBand.vue:22,26`; `locale.spec.js:129-143` 4 section |
| A6 | minor | **agree** | **closed** | `useNav.js:9`; `config.spec.js:66-76`; `nav.*` 2 locale |
| A7 | minor | **agree** | **closed** (phần `DEFAULT_LOCALE`) | `i18n/index.js:19-20`, `instance.js:2,7`; phần file `instance.js` ngoài danh sách §5 vẫn còn nhưng là hệ quả tách instance, chấp nhận |
| A8 | minor | **agree** | **open (để sau, parent không sửa)** | `i18n/index.js:7-18` vẫn `applyBrand` + hằng `BRAND='DLTeam'`; `messages = { vi: applyBrand(vi), en: applyBrand(en) }` |
| A9 | minor | **agree** | **closed** | `qr.options.js:106-109`, `QrForm.vue:70,82,116`, `qr.spec.js:140-149` |
| A10 | minor | **agree** | **closed** | 3 file layout `t("common.*")`; key 2 locale; grep aria-label tiếng Anh = 0 |
| A11 | minor | **agree** | **open (để sau)** | `useSeo.js:39-47` vẫn không có tham số `locale` |
| A12 | minor | **agree** | **closed** | `useSeo.js:46,60,66,75-82`, `NotFoundView.vue:25`, `seo.spec.js:189-218` |
| A13 | minor | **agree** | **closed** | KT `CAU-TRUC-WEBSITE.md:344,350` ghi `/:locale/bai-viet`; `routes.js:41-51` |
| A14 | minor | **agree** | **closed** (kèm ghi chú N3: redirect phía client, không phải 301) | `routes.js:13-16`; lưu ý `path` redirect không kèm `.htaccess` 301 |
| A15 | minor | **agree** | **closed** (phần comment + meta description; og:image tĩnh vẫn chấp nhận) | `index.html:8,17` |
| A16 | minor | **agree** | **open (để sau)** | `site.config.js:3-14` không `domain`/`contact`; `nav.config.js:2-10` không `visible`/`external`; `tools.registry.js` không `outputs` |
| A17 | minor | **agree** | **closed** | `BAO-CAO-THI-CONG.md:123` ghi prefill query + test |
| A18 | minor | **agree** | **open (để sau)** | `useLocale.js:6` `LOCALE_RE = /^(vi\|en)$/`; `routes.js:18,24,30,36,42,47,53`; `gen-static.mjs:37-38`; `scripts/lib/static.mjs:4`; `LangSwitch.vue:10,17` |
| A19 | minor | **agree** | **closed** | `BAO-CAO-THI-CONG.md:123-128` (query, phép thử S4/S7, accordion, select format, 2 tiêu đề) |
| A20 | minor | **agree** | **open (để sau)** | `QrForm.vue:22` `logoSource` vẫn ở QrForm; select format `QrForm.vue:230-237` — đã ghi ở report `:126` |
| A21 | minor | **agree** | **closed** | `main.js:10-16`; `i18n/index.js:19-20` |

## 3. Trả lời từng finding của B (B-01..B-11)

| ID | Mức | Trả lời | Trạng thái | Bằng chứng tôi tự kiểm |
|---|---|---|---|---|
| B-01 | minor | **agree** | **open (để sau)** | Gate vẫn nháy kép: `grep -rnoE 't\("[a-z_]+[a-z0-9_]*"\)' src` → 0 dòng; code dùng `t('...')`. Kiểm thực chất bằng grep cả 2 loại nháy: `grep -rnoE "t\(['\"][a-z_]+[a-z0-9_]*['\"]\)" src` → 0 dòng (hiện không có key phẳng nào), nhưng gate vẫn pass giả nếu có |
| B-02 | minor | **agree** | **open (để sau)** | Gate grep `hero\.rating|nav\.home|...` trên `vi.json` không thể khớp key lồng; kiểm bằng node: `nav.home` = `"Trang Chủ"`/`"Home"` (tồn tại cả 2), `hero.rating` đã xoá |
| B-03 | minor | **agree** | **open (để sau)** | `grep -rn "[àáảãạăâđêôơư]" src/features/qr/*.vue \| grep -v "<!--" \| grep -v "^\s*//"` vẫn in 2 dòng `QrTool.vue:43`, `QrTool.vue:52` (comment); filter đúng `grep -vE '^[^:]+:[0-9]+:\s*//'` → 0 dòng |
| B-04 | minor | **agree** | **closed** | `QrForm.vue:110` `RouterLink`; `grep href="#"` → 0 |
| B-05 | minor | **agree** | **closed** | `index.html:8,17`; `grep -n "variants.css" index.html` → 0 |
| B-06 | minor | **agree** | **closed** | 3 aria-label → `t("common.*")`; key 2 locale; grep chuỗi tiếng Anh trong aria-label = 0 |
| B-07 | minor | **agree** | **closed** | `qr.spec.js:151-163`; chạy thật xanh |
| B-08 | minor | **agree** | **closed** | `BAO-CAO-THI-CONG.md:124` (S4: thêm mục nav làm `config.spec` fail; S7: registry `thu-nghiem` ra thẻ thứ 4) |
| B-09 | minor | **agree** | **closed** | `qr.spec.js:35-51` mount kèm router; `npx vitest run` không còn `[Vue warn]` |
| B-10 | minor | **agree** | **closed** | `BAO-CAO-THI-CONG.md:123` |
| B-11 | minor | **agree** | **closed** | `src/__tests__/htaccess.spec.js:1-31`, 3 test xanh |

## 4. Finding mới

| ID | Mức | Mô tả (1 câu) | Bằng chứng | Đề xuất |
|---|---|---|---|---|
| N1 | **major** | `src/styles/tokens.css` tồn tại và được import nhưng **không có hiệu lực**: mọi biến token không được tham chiếu ở đâu, `--color-primary` còn bị daisyUI ghi đè, không có token font → tiêu chí KT §8 dòng 4 ("đổi màu/bo góc/font = sửa 1 file") vẫn chưa đạt về hành vi dù A2 đã được sửa về mặt file. | `tokens.css:1-13` chỉ khai báo `:root { --color-primary…--radius-xl }`, không có `font-family`; `grep -rn "var(--" src --include=*.vue --include=*.css` → **0**; build CSS: `--color-primary:#2563eb` rồi daisyUI đặt lại `--color-primary:oklch(45% .24 277.023)` / `oklch(58% .233 277.117)` (ghi đè sau, cùng/cao hơn specificity), 1 consumer duy nhất là `.btn` của daisyUI dùng biến của chính nó; 13 class `blue-600\|blue-700` hardcode trong `.vue` (vd `BaseButton.vue:26`), 17 chỗ `blue-*\|#2563eb`. Sửa `tokens.css` không đổi màu nút/heading/hero nào. | Hoặc (a) nối token vào theme: `@theme { --color-primary: var(--color-primary); --color-brand: … }` / `@plugin "daisyui/theme" { --color-primary: #2563eb; --radius-selector: … }`, thay `blue-*` bằng `primary`, thêm token font; hoặc (b) parent ghi rõ vào bảng xử lý/deviations "tokens.css là bộ khai báo dùng chuyển tiếp, chưa nối theme; KT §8 dòng 4 chấp nhận chưa đạt" — khi đó N1 hạ xuống minor. |
| N2 | minor (ghi chú, ngoài phạm vi S10) | `docs/BAO-CAO-THI-CONG.md` sau vòng sửa tự mâu thuẫn: `deviations` (dòng 130) vẫn ghi "(a) S6 bỏ tour v-onboarding và gỡ dependency `v-onboarding`" và "(b) ContributeBand … đang ẩn", "(d) … không có styles/tokens.css", §6 dòng 4 (91) vẫn "✗ chưa đạt — Không có src/styles/tokens.css", §2 (26-31, 53) vẫn 188.04 KB / 6 file 30 test; trong khi §1 (19) đã 7/39 và §9 (128) khẳng định đã sửa. | `BAO-CAO-THI-CONG.md:91,130` vs `:19,128`; đối chiếu số thật: 39 test, 191,715 B, 67,760 B | Cập nhật dòng 130 (bỏ (a),(b), sửa (d) còn A11/A16/A18 + N1), §6 dòng 4, §2, dòng 3, §1 dòng 20 (S10) |
| N3 | minor | 5 đường cũ được redirect phía client (router) nên trả HTTP 200 rồi đổi URL bằng history, không phải 301 như mục đích L7 với link đã index. | `routes.js:13-16` (redirect trong router; `.htaccess:1-20` không có rule 301 nào ngoài www→apex); hành vi đúng với gợi ý A14 nhưng khác 301 thật | Nếu muốn giữ SEO cho link cũ: thêm 301 ở `.htaccess` (hoặc Cloudflare Rules) cho 5 path; nếu không, ghi nhận chấp nhận |
| N4 | minor | Tour thực tế chưa được test hành vi: cả 3 test mount QrTool đều `stubs: { VOnboardingWrapper: true }` nên `start()`, số bước, gắn `.step_*` chỉ được đảm bảo bởi đọc code; lỗi selector tour sẽ không làm test đỏ. | `qr.spec.js:46,205,231`; không test nào trong 7 file chạm `step_coban_\|step_nangcao_`; tôi đã đối chiếu tay: đủ `step_coban_1..6`, `step_nangcao_1..7` (xem §0) | Thêm test (không stub) hoặc test hằng số bước/selector; không bắt buộc |

## 5. Kết luận

**BLOCK** — 0 `blocking`; **1 `major` chưa xử lý** (N1: tokens.css không được nối vào đâu, KT §8 dòng 4 vẫn chưa đạt về hành vi, ảnh hưởng trực tiếp tiêu chí nghiệm thu mà A2 viện dẫn). Toàn bộ 5 major A1–A5 vòng 1 đã xử lý đúng và đủ; 30/30 → 39/39 test thật (7 file), build 12.0s, `index-*.js` 191,715 B ≤ 280 KB, CSS 67,760 B ≤ 80 KB, sitemap 16 URL, `.htaccess` có trong `dist/`; 5 phép thử S9 vẫn được report ghi nhận (B-08 đã bổ sung); các minor chưa sửa (A8, A11, A16, A18, A20, B-01, B-02, B-03) đúng danh sách parent đã cho defer. Nếu parent quyết N1 là chấp nhận được (ghi rõ deviations, hoặc sửa `@theme`/daisyUI theme + thay `blue-*`), thì không còn major nào và tôi chuyển APPROVE; N2/N3/N4 là minor, không chặn.

deviations: (1) `tokens.css` chỉ là khai báo `:root` chưa được tham chiếu/ghi đè bởi daisyUI, thiếu token font → KT §8 dòng 4 chưa đạt thực chất; (2) redirect 5 đường cũ là client-side (không 301); (3) tour được khôi phục đủ 2 wrapper + 6/8 bước khớp bản gốc nhưng test stub `VOnboardingWrapper`; (4) minor chưa sửa còn lại: A8, A11, A16, A18, A20, B-01, B-02, B-03; (5) report §2/§6/deviations còn số và câu của trạng thái trước sửa.
