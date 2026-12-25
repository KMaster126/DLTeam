# A — Phản biện vòng xác nhận cuối S10 (vòng 3)

Ngày: 16/12/2026. Repo: `/root/work/DLTeam` (gốc `370560a`, thay đổi trong working tree). Không sửa file repo, không commit, không cài gói; chỉ chạy test/build (ghi `dist/`, đã gitignore).

## 1. Kiểm chứng bằng lệnh

| Hạng mục | Lệnh | Kết quả thật |
|---|---|---|
| Test | `npx vitest run` | **8 file / 42 test pass** (qr 10, locale 11, seo 5, articles 4, i18n 2, config 5, htaccess 3, tokens 2); 41.81s |
| Build | `npm run build` | Thành công, 153 module, **15.30s**; `index-BkaAtp63.js` **191.72 kB** (gzip 70.96); `index-Dk6FSEia.css` **70.41 kB** (gzip 12.41); `ToolView` 154.29 kB; `gen-static: 16 URL` |
| Token refs | `grep -rn "var(--dt-" src \| wc -l` | **17 dòng** (16 trong component + `main.css:7`) |
| Token trong CSS build | `grep -o -- "--dt-color-primary:[^;]*" dist/assets/index-*.css` | `--dt-color-primary:#2563eb`, `--dt-color-primary-hover:#1d4ed8`, `--dt-font-sans:"Open Sans",...`; utility biên dịch đúng: `.bg-\[var\(--dt-color-primary\)\]{background-color:var(--dt-color-primary)}`, `.text-\[var(--dt-color-primary)\]`, `body{font-family:var(--dt-font-sans)}` |
| blue-600/700 còn sót | `grep -rnE "blue-(600\|700)" src` | **none** |

## 2. Đối chiếu từng finding vòng 2

| Finding | Trạng thái | Bằng chứng |
|---|---|---|
| **N1 / B-13 (major vòng 2 — token vô hiệu)** | **CLOSED** | `src/styles/tokens.css:1-15`: toàn bộ biến đổi sang tiền tố `--dt-*` (`--dt-color-primary:#2563eb:4`, hover `:5`, text/muted/border/surface `:6-9`, radius `:10-13`, font `:14`), không còn `--color-primary` trần nên không đụng/không bị daisyUI ghi đè. `src/assets/main.css:1` import tokens, `:6-8` `body { font-family: var(--dt-font-sans) }`. 16 chỗ trong 14 file `.vue` dùng `var(--dt-...)` (vd `BaseButton.vue:26,28`, `ToolCardGrid.vue:46`, `HeroSection.vue:41`, `BaseBadge.vue:14`, `SectionHeading.vue:20`, `NavDesktop.vue:26`, `BrandLogo.vue:11`, `NotFoundView.vue:32`, `ToolLayout.vue:24`, `QrForm.vue:110`, `QrPreview.vue:64`, `ToolView.vue:25`, `BackToTop.vue:14`). CSS build chứa đúng biến `--dt-*` và utility tham chiếu chúng; đổi hex primary trong tokens.css giờ đổi màu thật (bo góc còn tồn dư — xem §3). Font Open Sans đã load ở `index.html:21` và áp qua `var(--dt-font-sans)`. |
| **blue-* còn lại ghi deviations** | **CLOSED** | Không còn `blue-600/700` trong `src`. Deviations dòng 141 mục (f) liệt kê đủ 10 dòng còn lại: `BackToTop.vue:14` blue-500, `ToolCardGrid.vue:44` border-blue-300, `BaseButton.vue:28` bg-blue-50, `QrPreview.vue:64` blue-900S, `QrForm.vue:106,110,128,214,233` blue-500, `ToolView.vue:25` bg-blue-50. Đối chiếu `grep -rnE "blue-(600\|700\|...)`: khớp danh sách. |
| **N2 / B-12 (minor tài liệu tự mâu thuẫn)** | **CLOSED** | `docs/BAO-CAO-THI-CONG.md:20` (8/42), `:26-28` (191.72 KB / 70.41 KB / ToolView 154.29 KB), `:31` (8 file/42 test), `:91` §6 dòng 4 đã `✓ đã đạt (sau vòng sửa 2)` kèm mô tả `--dt-*`/font/component, `:130` F15, `:135-138` F15–F18, `:141` deviations (a)(b)(d) đã ghi đã khôi phục/đã sửa kèm (e)(f)(g)(h). `grep -nE "Không có src/styles/tokens\|/:locale/docs"` không còn dòng khẳng định cũ; KT `docs/CAU-TRUC-WEBSITE.md:350` ghi rõ **không có route `/docs` ở v1**, `:344` `/bai-viet`. |
| **N3 (minor redirect client, không 301)** | **CHẤP NHẬN (đã ghi deviations)** | `public/.htaccess:1-20` chỉ có 301 www→apex, không có rule 301 cho 5 đường cũ; redirect nằm ở router (`src/router/routes.js:11-15`). Deviations (h) ghi "redirect 5 đường cũ là tạm thời phía client, chưa có 301". Đủ để đóng minor theo phương án "ghi nhận chấp nhận". |
| **N4 / B-15 (minor tour chưa test)** | **CLOSED (đạt yêu cầu tối thiểu)** | `src/__tests__/qr.spec.js:223-259`: mount QrTool với stub khai báo `props: { steps, options }`, assert `findAllComponents({name:'VOnboardingWrapper'})` = 2, `steps` lần lượt 6 và 8, và `document.querySelector` đủ `.step_coban_1..6`, `.step_nangcao_1..7`. Test chạy pass. Lưu ý nhỏ: vẫn là stub nên không chạy `start()`/`attachTo` thật của `v-onboarding` (rủi ro API còn lại thấp, không chặn). |
| **B-14 (minor 2 comment lỗi thời)** | **CLOSED** | `src/views/NotFoundView.vue:13` đã sửa thành "noindex nên useSeo không phát canonical/hreflang"; `src/features/qr/QrTool.vue:40` đã sửa thành "Mọi nơi mount QrTool (kể cả unit test) đều đã cài router; vẫn kiểm route?.query cho an toàn". Khớp hành vi thực tế (`noindex: true` ở `NotFoundView.vue:29`). |

## 3. Finding mới / tồn dư

Không có **blocking** hay **major** mới. Các ghi nhận minor (không chặn S10):

1. **Token bo góc/chữ phụ khai báo nhưng chưa có consumer** (tồn dư một phần của N1, mức minor): `--dt-radius-sm/:10`, `--dt-radius/:11`, `--dt-radius-lg/:12`, `--dt-radius-xl/:13`, `--dt-color-text/muted/border/surface/:6-9` không được tham chiếu (`grep -rn "var(--dt-radius\|var(--dt-color-text\|..." src \| wc -l` = **0**); component vẫn dùng `rounded-lg/rounded-xl` cứng. Hệ quả: đổi màu chủ đạo và font giờ có hiệu lực thật qua 1 file, nhưng đổi **bo góc** trong `tokens.css` chưa đổi UI. KT dòng 172/446 vẫn mô tả tokens gồm "bo góc, khoảng cách" trong khi file không có token khoảng cách — nên ghi rõ hoặc bổ sung consumer/ghi deviations nếu muốn đạt trọn chữ "bo góc, khoảng cách" của KT §8 dòng 4.
2. **`QrPreview.vue:64` còn class rác `hover:bg-blue-900S`** (có sẵn từ bản gốc, không do vòng sửa này; đã ghi trong deviations (f)). Tailwind không sinh rule cho `blue-900S` nên hover không đổi màu — lỗi hiển thị cũ, không liên quan tiêu chí S10.
3. `tokens.spec.js:11-13` assert chuỗi cứng `'--dt-color-primary: #2563eb'` (phụ thuộc đúng một dấu cách) — dễ vỡ khi format lại file; minor về test, không ảnh hưởng hành vi.

## 4. Kết luận

**APPROVE** — 0 `blocking`, 0 `major` chưa xử lý. N1/B-13 (major duy nhất vòng 2) đã được xử lý thực chất và kiểm chứng bằng output build/CSS; N2/B-12, N4/B-15, B-14 đã đóng; N3 ghi nhận ở deviations (h). Số đo tự chạy khớp báo cáo: 8 file/42 test pass, build 15.30s, `index-*.js` 191.72 kB ≤ 280 KB, CSS 70.41 kB ≤ 80 KB, sitemap 16 URL, `grep var(--dt-` = 17 dòng. Tồn dư minor: radius/text/surface token chưa có consumer (bo góc chưa đổi qua 1 file) + KT còn chữ "khoảng cách"; `hover:bg-blue-900S` cũ; test tokens bám chuỗi cứng.

deviations: không sửa file repo/không commit/không cài gói (chỉ `npm run build` ghi `dist/`); N3 redirect client chấp nhận theo deviations (h); tồn dư minor về token radius/text/surface/spacing chưa có consumer và `QrPreview.vue:64 hover:bg-blue-900S` là lỗi cũ đã ghi trong deviations (f), không chặn S10.
