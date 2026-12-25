# Phản biện A — đối chiếu đặc tả & kiến trúc

Phạm vi: `git diff 370560a -- . ':(exclude)docs'` + toàn bộ file untracked (trừ `docs/`). Repo không bị sửa; chỉ chạy lệnh đọc và 1 lần `npm run build` (ghi vào `dist/`, đã gitignore). Thử router trên bản nháp ngoài repo `/root/work/review-scratch/probe.mjs`.

## 0. Bằng chứng nền tự chạy lại

| Việc | Lệnh | Kết quả |
|---|---|---|
| Test | `npx vitest run` | `Test Files 6 passed (6)` / `Tests 30 passed (30)` |
| Build | `npm run build` | `built in 12.41s`; `index-CsDwOfQk.js` 188,036 B (188.04 KB), `index-CYYJqHAt.css` 67,358 B (67.36 KB); `gen-static: 16 URL` |
| Artifact | `ls dist/.htaccess dist/sitemap.xml dist/llms.txt dist/robots.txt` | có đủ; `grep -c "<url>"`=16, `xhtml:link`=48, `GPTBot`=1 |
| Bundle | `npm ls flowbite preline v-onboarding` | `(empty)` |
| Gate grep S1/S3/S6/S7/S9 | các lệnh trong đặc tả | đều 0 dòng, khớp báo cáo |
| Số key i18n | so `git show 370560a:public/language/*.json` với `src/i18n/locales/*.json` | 59→126 key lá; mọi giá trị đã map giữ nguyên từng chữ, chỉ khác ở đúng các key S7 cho phép đổi (`hero.*`, `home.tools.*`, `footer.describe`) |
| Router | `npx vite-node /root/work/review-scratch/probe.mjs` | `/vi`→home, `/vi/qr-code`→tool, `/en/taixuong`→tool, `/vi/bai-viet`→articles, `/vi/cong-cu`→notFound, `/qr-code`→notFound-catchall, `/fr/qr-code`→notFound-catchall |
| Commit | `git log --oneline -1` | `370560a` (L9 ok, chưa commit) |

## 1. Bảng finding

| ID | Mức | Mô tả (1 câu) | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| A1 | major | Bỏ dependency `v-onboarding` và tour onboarding của trang QR dù S2 ghi rõ "Giữ … `v-onboarding`" và §2 cấm đổi hành vi công cụ QR. | `package.json:19-28` (không còn `v-onboarding`); `git show 370560a:src/components/QRCode.vue` có `VOnboardingWrapper`, `wrapper.value.start()`, 14 step; `docs/BAO-CAO-THI-CONG.md` deviations (a) | Khôi phục `v-onboarding` + tour (có thể giữ nguyên 14 step), hoặc chủ nhân ký duyệt việc bỏ tour thành quyết định chính thức (ghi vào KT/đặc tả). |
| A2 | major | Không tạo `src/styles/tokens.css` và `src/assets/main.css` không `@import` tokens.css, dù §5 (dòng `src/assets/main.css`) ghi "+ import `tokens.css` (S5)" và KT §4/§8 dòng 4 là tiêu chí nghiệm thu. | `ls src/styles` → không tồn tại; `src/assets/main.css:1-3` chỉ 3 dòng; `docs/BAO-CAO-THI-CONG.md` §6 dòng 4 "✗ chưa đạt" | Tạo `src/styles/tokens.css` (màu/bo góc/font) + `@import` vào `main.css`, hoặc chốt bỏ dòng 4 của KT §8 (đặc tả S2 và S5 đang mâu thuẫn — xem §4 dưới). |
| A3 | major | `public/.htaccess` không loại trừ `/assets/`, `/images/` nên một ảnh/JS không tồn tại sẽ trả `index.html` (HTML) thay vì 404, trái KT §5.11; chỗ lệch KT này không được ghi vào báo cáo. | `public/.htaccess:10-16` (`-f/-d` rồi `RewriteRule . /index.html [L]`); KT §5.11 "Rule rewrite của SPA phải loại trừ `/assets/`, `/images/`, tệp tĩnh" | Thêm `RewriteCond %{REQUEST_URI} !^/(assets|images)/` trước rule fallback (hoặc ghi nhận quyết định giữ đúng 4 phần của S5 và để chủ nhân chọn). |
| A4 | major | Link "Điều khoản sử dụng" trong form QR vẫn là `href="#"` nên vẫn trỏ vào hư không dù `/vi/dieukhoan` đã có, trái KT §7 nhóm A item 7. | `src/features/qr/QrForm.vue:107`; `src/router/routes.js:26-30` (route đã có) | Đổi sang `RouterLink :to="localePath('/dieukhoan')"`. |
| A5 | major | Với `site.config.email = ''`, `ContributeBand` không render gì nên trang chủ hiện chỉ có 3 khối, không đạt Gate S7 ("đúng 4 khối Hero → Tools → Articles → Contribute"). | `src/config/site.config.js:9` (`email: ''`); `src/components/sections/ContributeBand.vue:22` (`v-if="email"`); `src/views/HomeView.vue:50` | Chủ nhân điền email (B4), hoặc đổi fallback: vẫn render khối với nút trỏ trang hướng dẫn/github, hoặc sửa Gate S7 cho khớp yêu cầu ẩn khối. |
| A6 | minor | Menu Header/Footer lấy `titleKey` của tool (nhãn dài kiểu "Trình tạo mã QR dễ dùng") nên 3 key `nav.qr`, `nav.download`, `nav.docs` do S3 đổi tên thành vô dùng. | `src/composables/useNav.js:8-13`; `grep -rn "nav\.qr\|nav\.download\|nav\.docs" src` → 0 dòng; `src/i18n/locales/vi.json:2-8`, `:66-81` | Nếu muốn nhãn menu ngắn như trước: `useNav` trả `key: 'nav.' + tool.id` (giữ `titleKey` cho thẻ trang chủ); nếu chấp nhận nhãn tool thì ghi vào deviations và xoá/ghi chú key `nav.*` không dùng. |
| A7 | minor | Tạo thêm `src/i18n/instance.js` (ngoài danh sách §5) và instance dùng `DEFAULT_LOCALE` hardcode `'vi'` thay `siteConfig.defaultLocale` → hai nguồn cho locale mặc định (L6), đúng chỗ đã làm phép thử S9 (ii) fail. | `src/main.js:6`; `src/i18n/instance.js:5-10`; `src/i18n/index.js:19-20`; `src/config/site.config.js:6` | `instance.js`: `locale: siteConfig.defaultLocale`; `i18n/index.js`: `export const DEFAULT_LOCALE = siteConfig.defaultLocale`, `LOCALES = siteConfig.locales` (hoặc ghi rõ đây là hằng của S3 và chấp nhận trùng). |
| A8 | minor | `applyBrand()` thay chuỗi `DLTeam` bằng `siteConfig.name` lúc nạp messages (S3 chỉ yêu cầu `messages = { vi, en }`, và invariant 8 nói không sửa chuỗi bản dịch), đồng thời vẫn để hằng `BRAND = 'DLTeam'` trong code. | `src/i18n/index.js:7-18`; `docs/BAO-CAO-THI-CONG.md` §4 phép thử i | Dùng interpolation `{name}` trong các key `meta.*`/`footer.*` (giá trị vẫn nguyên chữ khi name = DLTeam), thay vì replace chuỗi toàn cục; bỏ hằng `BRAND`. |
| A9 | minor | `aria-controls` của 2 nút tab QR không khớp id panel (`basic`/`advanced` vs `coban`/`nangcao`) nên quan hệ tab↔panel bị đứt với trình đọc màn hình. | `src/features/qr/QrForm.vue:68` (`:aria-controls="item.id"`), `:79` (`id="coban"`), `:113` (`id="nangcao"`) | Cho panel `:id="item.id"` hoặc `aria-controls` trỏ `coban`/`nangcao`. |
| A10 | minor | 3 `aria-label` tiếng Anh hardcode, không có key i18n — nằm ngoài ngoại lệ của bất biến 1 ("aria-label kỹ thuật đã có i18n key"). | `src/layouts/ToolLayout.vue:23` ("Breadcrumb"), `src/components/layout/NavDesktop.vue:20` ("Main"), `src/components/layout/NavMobile.vue:24` ("Menu") | Thêm key `common.nav.main`, `common.nav.mobile`, `common.breadcrumb` (2 locale) hoặc chấp nhận và ghi rõ. |
| A11 | minor | `useSeo()` không nhận tham số `locale` như chữ ký S8 yêu cầu (luôn đọc từ `useLocale`). | `src/composables/useSeo.js:39-46`; đặc tả S8 mục 1 | Thêm `locale` tuỳ chọn (mặc định theo `useLocale`) hoặc cập nhật đặc tả. |
| A12 | minor | Trang 404 vẫn phát `canonical`/`hreflang` trỏ tới URL không tồn tại và không có `noindex`. | `src/views/NotFoundView.vue:16-25`; `dist/index.html` không có robot meta cho 404 | Bỏ canonical/hreflang khi không tìm thấy, thêm `robots: noindex`. |
| A13 | minor | Route danh sách bài viết là `/:locale/bai-viet` trong khi KT §5.11 chỉ ghi `/:locale/cong-cu` → ArticlesView và `/:locale/bai-viet/:slug`; `/vi/cong-cu` hiện ra 404. | `src/router/routes.js:38-41`; probe `/vi/cong-cu -> notFound`; KT §5.11 | Ghi nhận `/bai-viet` là nguồn chính thức cho danh sách bài (cập nhật KT §5.11), hoặc thêm alias/redirect `/cong-cu`. |
| A14 | minor | Link cũ không có locale (`/qr-code`, `/taixuong`, `/tailieu`, `/dieukhoan`, `/chinhsach`) giờ ra `NotFoundView`, không có 301 về `/vi/...` — lý do của L7 ("khỏi phá link cũ") không còn trọn vẹn. | probe: `/qr-code -> notFound-catchall`; `src/router/routes.js:48-57`; `public/.htaccess` không có rule redirect nào khác (theo đúng S5) | Chủ nhân quyết: thêm 301 ở router (route redirect cho các path cũ) hoặc ở `.htaccess`/Cloudflare; nếu không thì ghi nhận là chấp nhận phá link cũ. |
| A15 | minor | `index.html` còn comment trỏ `./src/assets/variants.css` (file đã xoá ở S1), thiếu `<meta name="description">` mặc định, và hardcode domain trong `og:image` (domain trùng lặp ngoài `site.config.baseUrl`). | `index.html:11,17`; `dist/index.html` | Xoá comment; thêm meta description mặc định; (tuỳ chọn) sinh og:image từ `site.config` bằng plugin lúc build. |
| A16 | minor | Một số điểm KT bị đặc tả S4 điều chỉnh nhưng chưa ghi nhận: `site.config` không có `domain`/`contact.email`/`contact.socials` (KT §5.1), `nav.config` không có `visible`/`external` (KT §5.2, không ẩn được 1 mục), registry không có `outputs` (KT §5.3). | `src/config/site.config.js:3-14`; `src/config/nav.config.js:2-10`; `src/config/tools.registry.js:3-47` | Chấp nhận dạng của S4 và cập nhật lại KT cho khớp (hoặc bổ sung `visible`/`outputs` khi làm backend ở §11). |
| A17 | minor | Thêm tính năng ngoài phạm vi S1–S9: `QrTool` đọc/prefill query (`?data=&style=&color=&bg=&size=&format=`) nhưng không nằm trong bước nào và không có trong dòng `deviations` của báo cáo. | `src/features/qr/QrTool.vue:40-80`; `src/__tests__/qr.spec.js:162-211` | Giữ (khớp KT §7 nhóm B, đã ghi chú trong trang điều khoản) nhưng bổ sung vào `deviations`/báo cáo; nếu không muốn làm sớm thì tách sang bước sau. |
| A18 | minor | Thêm ngôn ngữ thứ ba vẫn phải sửa ≥5 file (KT §8 dòng 8 chưa đạt): `LOCALE_RE`, regex route, import/messages i18n, `readMessages` trong gen-static, `LangSwitch`. | `src/composables/useLocale.js:6,24`; `src/router/routes.js:14,20,26,32,38,43,49`; `src/i18n/index.js:1-2,18-20`; `scripts/gen-static.mjs:36-39`; `src/components/layout/LangSwitch.vue:10,17` | Sinh locale list từ `site.config.locales` (regex route + `LOCALES` + import động) — hoặc ghi nhận đây là giới hạn đã biết (báo cáo đã ghi). |
| A19 | minor | Báo cáo thiếu các ghi chép mà đặc tả bắt buộc: kết quả phép thử phá test S4 (`nav.config` thêm mục tạm) và S7 (thêm registry `thu-nghiem`), ghi chú accordion S2, ghi chú vị trí select định dạng S6, ghi chú 2 tiêu đề QR trùng nhau ở S5. | `docs/BAO-CAO-THI-CONG.md` §3–§4 (chỉ có 5 phép thử S9) | Bổ sung 5 mục này vào báo cáo (hoặc dán output gate từng bước nếu còn). |
| A20 | minor | State UI `logoSource` nằm trong `QrForm` (đặc tả S6 nói state thuộc `QrTool`, con chỉ nhận props/phát event); select định dạng đặt trong `QrForm` (được phép, nhưng không ghi vào báo cáo). | `src/features/qr/QrForm.vue:20,26-40`; `QrForm.vue:227-234` | Chấp nhận (state thuần UI, không ảnh hưởng output QR) và ghi vào báo cáo, hoặc đưa `logoSource` vào `options` của `QrTool`. |
| A21 | minor | Locale ban đầu của instance là `'vi'` hardcode; component không gọi `useLocale` (ArticlesView) render lần đầu bằng `vi` trên `/en/...` trước khi con set lại — có thể nháy chữ Việt. | `src/i18n/instance.js:7`; `src/views/ArticlesView.vue` (không gọi `useLocale`); `src/composables/useLocale.js:30-39` | `main.js` đặt locale từ segment đầu của `location.pathname` trước khi mount (hoặc mọi view gọi `useLocale`). |

## 2. Đối chiếu từng bước S1–S9 (tóm tắt)

| Bước | Kết quả | Thiếu/sai |
|---|---|---|
| S1 | ✓ | Đủ file xoá, router bỏ `/about`,`/test`, test i18n 2 test, `public/language/*` còn import trong test S1 rồi sửa ở S3 — không thấy sót. |
| S2 | ✓ (trừ A1) | Token class Flowbite đã thay hết (`grep` 0), `index.html`/`main.css`/`main.js` sạch flowbite/preline, bundle 188 KB/67.36 KB đạt ngưỡng, lock khớp `package.json`. Thiếu ghi chú accordion trong báo cáo (A19). |
| S3 | ✓ | Đủ 57 key map + 2 key BỎ; giá trị giữ nguyên (đã so từng key); `keySeparator` hết; test import path mới. Lệch nhỏ: instance tách file, `DEFAULT_LOCALE` trùng (A7). |
| S4 | ✓ | 3 config, `useNav`, 4 test config, `provide/inject` 0, `link_ref/link_href` 0. Thiếu bằng chứng phép thử phá test trong báo cáo (A19). |
| S5 | ✓ (trừ A2, A3) | Layouts, 7 component layout, 4 ui, `useLocale` + 9 test, `ToolView`/`NotFoundView`, route sinh từ registry, `dist/.htaccess` có. |
| S6 | ✓ (trừ A1, A4) | `features/qr/*` đủ 5 file, invariant 6 giữ nguyên (`dotsOptions` `{type,color}`, `bg` `{color}`, size 200, 4 format, `dlteam-qr`), `qr.spec` 7 test, không còn chữ Việt hiển thị. |
| S7 | ✓ (trừ A5) | 5 section + `SectionHeading`, 1 bài mẫu, 4 test, không còn rating/Google/Forbes/cloudinary, hero.jpg 153 KB về `public/images/`. |
| S8 | ✓ | `useSeo`/`useToolMeta`, 4 page content, `LegalView`, `gen-static` (fail nếu thiếu dist/registry rỗng), sitemap 16 URL/48 alternate, llms, robots, 4 test. |
| S9 | ✓ | Build + 30 test xanh, các grep 0, 5 phép thử có kết quả. Báo cáo thiếu vài ghi chú (A19). |

## 3. Bất biến §3 và quyết định L1–L9

- §3.1 ✓ (không còn chuỗi hiển thị trong `.vue`; 3 `aria-label` tiếng Anh không key — A10, minor).
- §3.2 ✓ `grep -rn "provide(\|inject(" src` → 0.
- §3.3 ✓ không `href="/..."` thiếu locale; mọi link qua `localePath()`/RouterLink; `localePath('/qr-code')` ở `HomeView:38` là slug lặp lại trong component (KT §9 cho phép `localePath('<slug>')`).
- §3.4 ✓ không domain trong component; chỉ còn ở `index.html`, `robots.txt`, `.htaccess` (file tĩnh, A15).
- §3.5 ✓ không import chéo `features/` (chỉ `views/ToolView` → `features/qr`).
- §3.6 ✓ đã đối chiếu từng props truyền cho `QRCodeVue3` (`qr.spec.js:132-160` kiểm `fileExt`, `dotsOptions`, `backgroundOptions`, `downloadOptions`, `width/height`, `image`, `download`).
- §3.7 ✓ 1 test cũ xoá đúng `HelloWorld.spec.js`; 30 test (chỉ tăng); không `skip`/`todo`.
- §3.8 ✓ đã so 57 key map: giá trị giống từng ký tự; chỉ các key S7 cho phép mới đổi.
- L1 ✓ (`createWebHistory`, `.htaccess` 4 phần đúng thứ tự, không Deny); L2 ✓ (`vi`, `/`→`/vi`); L3 ✓; L4 ✓ (không còn Flowbite/Preline/CDN; chỉ Tailwind 4 + daisyUI); L5 ✓ (bỏ khối thiết kế web, rating, logo Google/Forbes); L6 ⚠ một phần (A7/A8/A15); L7 ✓ slug giữ nguyên (`qr-code`,`taixuong`,`tailieu`), nhưng link cũ không locale giờ 404 (A14); L8 ✓ (văn xuôi tiếng Việt, tên file/biến tiếng Anh); L9 ✓ (chưa commit, không sửa ngoài working tree).

## 4. Chỗ đặc tả mơ hồ / mâu thuẫn buộc người làm tự chọn

1. **`tokens.css`**: §5 ghi `main.css` "+ import `tokens.css` (S5)" và KT §4/§8 dòng 4 yêu cầu `src/styles/tokens.css`, nhưng S2 mục 3 nói `main.css` "chỉ còn 3 dòng" và S5 "Làm gì" không có mục nào tạo `tokens.css`. Người làm chọn 3 dòng (A2).
2. **Nhãn menu công cụ**: S3 đổi tên key thành `nav.qr`, `nav.download`, `nav.docs`, nhưng S4 `useNav` lại sinh `key: titleKey` → 3 key `nav.*` thành vô dùng và nhãn menu thành tiêu đề tool (A6).
3. **Route danh sách bài**: S7 nói `/:locale/bai-viet`; KT §5.11 nói `/:locale/cong-cu` → ArticlesView (và cũng nhắc `/:locale/docs` mà S5 đã bỏ) (A13).
4. **`.htaccess`**: S5.9 cấm thêm rule ngoài 4 phần; KT §5.11 buộc loại trừ `/assets/`, `/images/` (A3).
5. **`ContributeBand` khi thiếu email**: S7 mục 6 nói ẩn cả khối, Gate S7 lại đòi "đúng 4 khối" (A5).
6. **`useNav` có áp `localePath` không**: S4 nói "không áp ở đây (S5)", S5 không nói nữa → người làm để component tự gọi `localePath` (nhất quán, nhưng đặc tả bỏ lửng).
7. **Nơi dựng i18n instance**: S3 "không tạo instance ở đây (việc của `main.js`)", S5 nói `main.js` dựng lại; nhưng `useLocale` và test cần cùng instance → phải tách `i18n/instance.js` (A7).
8. **`render QR` / nguồn `dot color`**: S2 mục 9 đổi `tap_onl`/`dots_coban`/`dots_nangcao` thành 1 `options.style`; ngữ nghĩa "tab Cơ bản luôn ép style square" của code cũ bị bỏ — S6 lại chỉ định 1 `options.style` nên coi như chốt mới, nhưng đặc tả không nói rõ hành vi này thay đổi.
9. **S3 gate grep** dùng mẫu `t("[a-z_]+")` (nháy kép) trong khi code dùng `t('...')` (nháy đơn) → gate pass "giả"; người làm không ghi chú.
10. **Thứ tự breadcrumb ToolLayout**: S5 nói "Trang chủ / <tên tool>", KT §5.5 nói "Trang chủ / Công cụ / tên" → người làm theo S5.

## 5. Kết luận

**BLOCK** — 0 blocking, nhưng còn **5 major chưa xử lý** (A1–A5): bỏ `v-onboarding`/tour trái chỉ thị S2; thiếu `styles/tokens.css` (KT §8 dòng 4 + §5); `.htaccess` thiếu loại trừ `/assets/`,`/images/` (KT §5.11 + không ghi lệch); link điều khoản trong form QR vẫn `href="#"` (KT §7.7); trang chủ chỉ còn 3 khối khi `email=''` (Gate S7). Tất cả gate lệnh (build, 30 test, grep S1–S9, artifact `dist/`) đều xanh; không thấy vi phạm bất biến §3 hay L1–L9 nào ở mức blocking. Sau khi xử lý/chủ nhân phán quyết A1–A5 (và các minor A6–A21), có thể APPROVE.

deviations: (1) bỏ `v-onboarding` + tour QR ngoài phạm vi S2; (2) không có `src/styles/tokens.css`, `main.css` chỉ 3 dòng; (3) `.htaccess` theo đúng 4 phần S5 nhưng thiếu loại trừ assets theo KT §5.11 và không ghi lệch; (4) thêm `src/i18n/instance.js` + `applyBrand()` thay tên thương hiệu lúc nạp messages; (5) thêm prefill query cho QR ngoài các bước S1–S9, không ghi trong `deviations`; (6) đặc tả tự mâu thuẫn ở 5 điểm (tokens.css, nhãn menu nav.*, route `/bai-viet` vs KT `/cong-cu`, .htaccess assets, ẩn ContributeBand vs Gate 4 khối) — người làm chọn theo câu chữ từng bước và chỉ ghi nhận một phần vào báo cáo.
