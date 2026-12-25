# Phản biện B — VÒNG 2 (phản biện chéo, S10)

Repo kiểm: `/root/work/DLTeam` (commit gốc `370560a`, thay đổi trong working tree).
Đóng băng: không sửa file trong repo, không commit, không cài gói. Chỉ chạy `npm run build`, `npx vitest run` (ghi `dist/`, gitignore) và lệnh đọc. 5 phép thử "đổi một chỗ" chạy trên bản sao `/root/work/review-scratch2` (rsync + symlink `node_modules`), đã hoàn nguyên từng file sau mỗi phép thử.

## 1. Chạy lại bằng chứng nền (output tự chạy)

```
$ cd /root/work/DLTeam && npx vitest run
 ✓ src/__tests__/qr.spec.js (9 tests) 2754ms
 ✓ src/__tests__/locale.spec.js (11 tests) 1264ms
 ✓ src/__tests__/seo.spec.js (5 tests) 626ms
 ✓ src/__tests__/articles.spec.js (4 tests) 527ms
 ✓ src/__tests__/i18n.spec.js (2 tests) 105ms
 ✓ src/__tests__/config.spec.js (5 tests) 37ms
 ✓ src/__tests__/htaccess.spec.js (3 tests) 18ms
 Test Files  7 passed (7)
      Tests  39 passed (39)
   Duration  31.10s
(không còn cảnh báo [Vue warn]: injection "Symbol(route location)" not found)
```

```
$ cd /root/work/DLTeam && npm run build
✓ 153 modules transformed.
dist/index.html                         1.38 kB
dist/assets/ToolView-Df551N3H.css       2.52 kB
dist/assets/index-BHRRP80j.css         67.76 kB
dist/assets/ToolView-CCZRjOZP.js      154.21 kB
dist/assets/index-kBNZX2Yi.js         191.72 kB
✓ built in 14.37s
gen-static: 16 URL → dist/sitemap.xml
```

`npm ls v-onboarding` → `└── v-onboarding@2.12.4`. Gate bundle: `index-*.js` 191.72 KB ≤ 280 KB (S2), CSS 67.76 KB ≤ 80 KB, sitemap 16 URL / 48 `xhtml:link`, `.htaccess` có trong `dist/`.

### 5 phép thử "đổi một chỗ" (B tự chạy lại trên `/root/work/review-scratch2`)

| # | Phép thử | Kết quả | Output tự chạy |
|---|---|---|---|
| i | `siteConfig.name = 'DLTeamX'` | ✅ | `PROBE_NAME_CONFIG=DLTeamX`, `PROBE_HEADER_HAS=true`, `PROBE_FOOTER_HAS=true`, `PROBE_TITLE=DLTeamX – Công cụ và kiến thức khoa học công nghệ` |
| ii | `siteConfig.defaultLocale = 'en'` | ✅ | `PROBE_DEFAULT_LOCALE=en`, `PROBE_REDIRECT_PATH=/en` |
| iii | thêm `nav.config.footer { key:'nav.test', to:'/test', order:20 }` | ✅ | `PROBE_HEADER_HAS_TEST=false`, `PROBE_FOOTER_HAS_TEST=true` |
| iv | `qr.constants.SIZE_DEFAULT = 300` | ✅ | `PROBE_CONST_SIZE=300` |
| v | xoá `meta.home.desc` khỏi `en.json` | ✅ fail đúng | `Test Files 1 failed (1)` / `Tests 1 failed | 1 passed (2)` tại `i18n.spec.js` (`expect(viKeys).toEqual(enKeys)`) |
| — | Hoàn nguyên | ✅ | `RESTORED_OK` (diff 4 file khớp repo) |

## 2. Kiểm các sửa F1–F14

| Fix | Kết quả kiểm | Bằng chứng |
|---|---|---|
| F1/A1 | Đạt | `package.json` trả lại `v-onboarding ^2.9.0` (resolve 2.12.4); `QrTool.vue` có 2 `VOnboardingWrapper` 6/8 bước; key `qr.tour.*` đủ 0 thiếu trong vi/en (script flatten); class `step_coban_1..6`, `step_nangcao_1..7` đều có trong QrForm/QrPreview; labels dùng đúng tên v-onboarding 2.x (`nextButton/previousButton/finishButton`, xem `node_modules/v-onboarding/dist/index.d.ts:42-46`); `qr.spec` stub wrapper. Build 153 module, test 9/9 xanh. |
| F2/A2 | Đạt hình thức | `src/styles/tokens.css` tồn tại, `src/assets/main.css:1` `@import "../styles/tokens.css"`. Tồn dư: xem B-13 (token chưa có consumer, thiếu font/khoảng cách). |
| F3/A3+B-11 | Đạt | `public/.htaccess` thêm `RewriteCond %{REQUEST_URI} ^/(assets|images|og)/` + `RewriteRule ^ - [L]` trước fallback; `src/__tests__/htaccess.spec.js` 3 test pass; rule fallback vẫn `[L]` không `[R]`. |
| F4/A4 | Đạt | `QrForm.vue:109` `RouterLink :to="localePath('/dieukhoan')"`; route `/:locale(vi|en)/dieukhoan` có ở `routes.js:32-37`. |
| F5/A5 | Đạt | `ContributeBand.vue` luôn render `<section>` + tiêu đề/lead, chỉ `v-if="email"` ở cụm nút; test `HomeView ... đủ 4 khối kể cả khi email rỗng` pass. |
| F6/A6 | Đạt | `useNav.js:9` `key: 'nav.' + tool.id`; `config.spec.js` test 5 khẳng định `nav.qr`, `nav.download`, `nav.docs`; key tồn tại cả 2 locale. |
| F7/A9 | Đạt | `qrTabs` có `panelId` `coban/nangcao`; tab `aria-controls` = panelId, panel `aria-labelledby` = tab id; test `aria-controls của tab khớp id panel` pass. |
| F8/A10+B-06 | Đạt | 3 `aria-label` đều `t('common.breadcrumb')`, `t('common.mainNav')`, `t('common.menu')`; key có trong vi/en (script lookup). `BackToTop` cũng dùng key `common.backToTop`. |
| F9/A12 | Đạt | `useSeo` nhận `noindex`; khi noindex bỏ canonical/hreflang, thêm `<meta name="robots" content="noindex">`; `NotFoundView` truyền `noindex: true`; `seo.spec` test 5 pass. |
| F10/A14 | Đạt | `routes.js:13-17` redirect 5 slug cũ về `/${defaultLocale}/${slug}`; `locale.spec` test redirect cả 5 pass. |
| F11/A15+B-05 | Đạt một phần | `index.html` đã bỏ comment `variants.css`, có `<meta name="description">`; còn hardcode domain trong `og:image` (đã ghi nhận ở KT §8 dòng 10 "một phần"). |
| F12/A21+A7 | Đạt | `i18n/index.js:19-20` `DEFAULT_LOCALE = siteConfig.defaultLocale`, `LOCALES = [...siteConfig.locales]`; `instance.js` dùng `DEFAULT_LOCALE`; `main.js:8-15` đặt `i18n.global.locale` + `document.lang` theo segment đầu pathname trước khi mount. |
| F13/B-07+B-09 | Đạt | `qr.spec.js` có test mount QrTool với router, đổi `#qr_style/#qr_color/#bg_color`, assert `dots`/`bg`/`revision`; các test mount QrTool đều dùng `createRouter` memory, vitest không còn warning injection. |
| F14/A17,B-08,B-10,A13,A19 | Đạt một phần | `docs/BAO-CAO-THI-CONG.md` §9 bổ sung đủ 5 ghi chú (query prefill, phép thử S4/S7, accordion, vị trí select format, 2 tiêu đề QR); KT §5.11 đã ghi `/bai-viet` → ArticlesView. Còn mâu thuẫn tài liệu cũ trong cùng báo cáo/KT: xem B-12. |

## 3. Trả lời từng finding của A (A1–A21)

| ID | Mức | Trả lời | Bằng chứng / trạng thái |
|---|---|---|---|
| A1 | major | agree | **closed** (F1): `v-onboarding@2.12.4` trong `package.json`, 2 tour 6/8 bước, key i18n đủ 2 locale, build/test xanh (mục 1–2). |
| A2 | major | agree | **closed** (F2) ở mức đặc tả: có `src/styles/tokens.css` + `main.css:1` import. Tồn dư chức năng ghi ở B-13 (minor). |
| A3 | major | agree | **closed** (F3): `.htaccess` loại trừ `/assets|images|og/`; `htaccess.spec.js` 3 test pass. |
| A4 | major | agree | **closed** (F4): `QrForm.vue:109` RouterLink `localePath('/dieukhoan')`, route tồn tại. |
| A5 | major | agree | **closed** (F5): `ContributeBand` luôn render section, nút `v-if="email"`; test 4 khối pass. |
| A6 | minor | agree | **closed** (F6): `useNav.js:9` `key: 'nav.'+id`; `config.spec` kiểm `nav.qr/download/docs`. |
| A7 | minor | agree | **closed** (F12): `DEFAULT_LOCALE`/`LOCALES` lấy từ `siteConfig`; `instance.js` không còn hardcode `'vi'`. |
| A8 | minor | agree | Chưa sửa (parent để sau): `src/i18n/index.js:7-18` vẫn `BRAND='DLTeam'` + `applyBrand()` replace chuỗi; `grep -n "BRAND"` còn. Minor, không chặn. |
| A9 | minor | agree | **closed** (F7): `qr.options.js` `panelId`, `QrForm` tab/panel khớp; test pass. |
| A10 | minor | agree | **closed** (F8): `NavMobile:24`, `NavDesktop:20`, `ToolLayout:23` dùng `t('common.*')`; key có 2 locale. |
| A11 | minor | agree | Chưa sửa (parent để sau): `useSeo({ title, description, path, image, type, jsonLd, noindex })` vẫn không có tham số `locale` (`src/composables/useSeo.js:39-48`). Minor. |
| A12 | minor | agree | **closed** (F9): `noindex` bỏ canonical/hreflang, thêm meta robots; `NotFoundView:22` `noindex: true`; `seo.spec:189-213` pass. |
| A13 | minor | agree | **closed** (F14): KT `docs/CAU-TRUC-WEBSITE.md:344` ghi `/:locale/bai-viet` → ArticlesView; còn sót `/:locale/docs` cũ trong cùng đoạn (B-12). |
| A14 | minor | agree | **closed** (F10): `routes.js:13-17` redirect 5 đường cũ; `locale.spec` test cả 5 path ra `/vi/...`. |
| A15 | minor | agree | **closed** một phần (F11): bỏ comment `variants.css`, thêm meta description; `og:image` domain tĩnh vẫn còn (`index.html:12`) nhưng đã ghi nhận ở KT §8 dòng 10 (một phần). |
| A16 | minor | agree | Chưa sửa (parent để sau): `site.config.js` vẫn không có `domain`/`contact.email`; `nav.config` không `visible`/`external`; registry không `outputs`. Minor. |
| A17 | minor | agree | **closed** (F14): docs §9 ghi rõ prefill query QR + test hợp lệ/sai. |
| A18 | minor | agree | Chưa sửa (parent để sau): `useLocale.js:6` `LOCALE_RE = /^(vi|en)$/`, `routes.js` regex `vi|en`, `gen-static.mjs`/`LangSwitch` vẫn hardcode; F12 chỉ sửa `DEFAULT_LOCALE/LOCALES`. Minor. |
| A19 | minor | agree | **closed** (F14): docs §9 có đủ 5 mục (S4/S7, accordion S2, select format S6, 2 tiêu đề S5). |
| A20 | minor | agree | Chưa sửa (parent để sau): `logoSource` vẫn ở `QrForm.vue:20` (state UI), không ghi báo cáo. Minor. |
| A21 | minor | agree | **closed** (F12): `main.js:8-15` đặt locale theo segment đầu pathname trước mount. |

## 4. Trả lời từng finding của B (B-01..B-11)

| ID | Mức | Trả lời | Bằng chứng / trạng thái |
|---|---|---|---|
| B-01 | minor | agree | Chưa sửa (không trong danh sách parent chấp nhận): gate S3 vẫn `grep -rnoE 't\("..."\)'` chỉ nháy kép; code vẫn dùng nháy đơn. Kiểm lại: không tìm thấy test/script quét `t('...')` động. Minor. |
| B-02 | minor | agree | Chưa sửa: `grep -rn "hero\.rating\|nav\.home..." src/i18n/locales/vi.json` vẫn 0 dòng vì key lồng; tra lồng nhau bằng node vẫn là cách đúng. Minor. |
| B-03 | minor | agree | Chưa sửa: lệnh gate S6 vẫn `grep -v "^\s*//"` sai vì có tiền tố `file:line:`. Minor. |
| B-04 | minor | agree | **closed** nội dung (F4): link điều khoản thành `RouterLink :to="localePath('/dieukhoan')"` (`QrForm.vue:109`). Phần mở rộng gate `href="#"`/nháy đơn chưa làm (liên quan B-01). |
| B-05 | minor | agree | **closed** (F11): `index.html` không còn comment `variants.css`; `grep -rn variants.css src index.html` = 0 dòng. |
| B-06 | minor | agree | **closed** (F8): 3 aria-label đã có key i18n `common.menu/mainNav/breadcrumb` (có cả 2 locale); `grep -rn 'aria-label="[A-Za-z]' src` = 0 dòng. |
| B-07 | minor | agree | **closed** (F13): `qr.spec.js` test `mount QrTool: đổi style/color/bg cập nhật props QrPreview và revision tăng` pass. |
| B-08 | minor | agree | **closed** (F14): docs §9 đã ghi kết quả 2 phép thử phá test S4 (`nav.config`) và S7 (registry `thu-nghiem`). |
| B-09 | minor | agree | **closed** (F13): mọi test mount QrTool dùng `createRouter/createMemoryHistory`; output vitest vòng 2 không còn `Vue warn` injection. |
| B-10 | minor | agree | **closed** (F14): docs §9 ghi rõ prefill query `?data=&style=&color=&bg=&size=&format=` (theo KT URL chia sẻ QR). |
| B-11 | minor | agree | **closed** (F3): `src/__tests__/htaccess.spec.js` 3 test kiểm RewriteEngine/www 301, loại trừ assets/images/og, fallback `[L]` không `[R]`; pass. |

## 5. Finding mới (vòng 2)

| ID | Mức | Mô tả | Bằng chứng | Đề xuất |
|---|---|---|---|---|
| B-12 | minor | `docs/BAO-CAO-THI-CONG.md` còn mâu thuẫn nội bộ sau F14: §6 dòng 4 vẫn `✗ chưa đạt — Không có src/styles/tokens.css; main.css chỉ 3 dòng`; dòng `deviations:` (a) vẫn nói "S6 bỏ tour v-onboarding ... gỡ dependency", (b) "khối ContributeBand ... đang ẩn", (d) "không có styles/tokens.css"; KT §5.11 còn liệt kê `/:locale/docs` dù S5 đã chốt không có. | `sed -n '91p;130p' docs/BAO-CAO-THI-CONG.md`; `sed -n '343-346p' docs/CAU-TRUC-WEBSITE.md` | Cập nhật lại các dòng cũ cho khớp trạng thái sau S10 (tokens có, tour có, ContributeBand render section, bỏ `/docs`). |
| B-13 | minor | `src/styles/tokens.css` mới chỉ là file khai báo: không có biến font/khoảng cách (KT §8 dòng 4 ghi "màu, chữ, bo góc, khoảng cách"), và không có chỗ nào tiêu thụ `var(--color-*)`/`var(--radius*)` — component vẫn dùng class `bg-blue-600/text-blue-600/rounded-xl` cứng, `main.css` không map `@theme`. Đổi màu trong tokens.css hiện không đổi UI, nên tiêu chí KT §8 dòng 4 "đổi màu chủ đạo, bo góc, font — sửa 1 file" chưa thực chất. | `grep -rn "var(--color\|var(--radius\|@theme" src index.html` → chỉ 2 dòng khai báo trong `tokens.css`; `tokens.css` không có `font`/spacing; 9 chỗ `bg-blue-600/text-blue-600/rounded-xl` trong component. | Map token vào Tailwind `@theme` (hoặc dùng `var(--color-primary)` ở component) và bổ sung token font/khoảng cách; nếu chưa làm thì ghi rõ đây là khung chờ, không tính là đạt KT §8 dòng 4. |
| B-14 | minor | Comment lỗi thời: `NotFoundView.vue:13-14` ghi "Giữ canonical cho URL sai" nhưng `noindex: true` đã bỏ canonical/hreflang; `QrTool.vue:40` ghi "mount trong unit test không cài router" nhưng mọi test QrTool giờ đều cài router (B-09). | `src/views/NotFoundView.vue:13-22`; `src/features/qr/QrTool.vue:40` | Sửa/xoá comment cho khớp hành vi. |
| B-15 | minor | Tour khôi phục chưa được test chạy thật: mọi test QrTool đều `stubs: { VOnboardingWrapper: true }`, nên không có assert số wrapper/step hay class `step_*`; nếu thiếu class hoặc sai API vẫn xanh test. | `qr.spec.js` các `mountQrTool` đều stub `VOnboardingWrapper`; `grep -rn "tour\|VOnboarding\|step_" src/__tests__` → 0 dòng. | Thêm test nhỏ mount QrTool không stub (hoặc assert props steps/wrapper ref) và kiểm đủ 6+8 phần tử gắn class. |

## 6. Kết luận

**APPROVE** — 0 `blocking`, 0 `major` chưa xử lý trong finding của cả hai bên. Các major A1–A5 đã được sửa và tự kiểm lại: 7 file / 39 test pass, `npm run build` thành công (153 module, 14.37s), `index-*.js` 191.72 KB ≤ 280 KB, CSS 67.76 KB ≤ 80 KB, sitemap 16 URL / 48 `xhtml:link`, `v-onboarding@2.12.4` hoạt động, 5/5 phép thử "đổi một chỗ" đạt (phép v fail đúng ở `i18n.spec.js`). Minor chưa sửa theo phán xử parent: A8, A11, A16, A18, A20, B-01, B-02, B-03; minor mới: B-12 (tài liệu còn dòng cũ), B-13 (tokens chưa được tiêu thụ), B-14 (comment lỗi thời), B-15 (test tour còn stub).

deviations: không sửa file trong repo/không commit/không cài gói (chỉ `npm run build` ghi `dist/`, gitignore); F1 khôi phục `v-onboarding` theo A1 đã được parent chấp nhận nên bundle `ToolView` tăng 92.20 → 154.21 KB (index vẫn 191.72 KB trong ngưỡng); 5 phép thử "đổi một chỗ" chạy trên `/root/work/review-scratch2` và đã hoàn nguyên; các tồn dư tài liệu/tokens ghi ở B-12/B-13/B-14/B-15 (minor, không chặn S10).
