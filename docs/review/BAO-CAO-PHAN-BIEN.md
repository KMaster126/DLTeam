# Báo cáo phản biện chéo — S10

Kết luận: **CHẤP THUẬN** (cả A và B cùng APPROVE ở vòng xác nhận cuối).
Repo: `/root/work/DLTeam`, commit gốc `370560a`, thay đổi nằm trong working tree (chưa commit).
Ngày: 16/12/2026. Số vòng: 1 review mù → sửa 1 → review chéo → sửa 2 → xác nhận cuối.

## 1. Bằng chứng nền của parent

| Việc | Tệp | Kết quả |
|---|---|---|
| Diff toàn bộ | `docs/review/diff-stat.txt`, `diff-stat-after-fix.txt` | 36 file sửa, +132 / −3171 dòng (chưa tính file mới) |
| Danh sách file | `docs/review/files.txt` | 37 mục (M/D) |
| Build | `docs/review/build.txt`, `build-after-fix.txt` | thành công, ~12s; `index-*.js` 191.715 B; `index-*.css` 70.413 B |
| Test | `docs/review/tests.txt`, `tests-after-fix.txt` | 8 file / 42 test pass; không skip/todo; không cảnh báo Vue |
| Trạng thái | `docs/review/status.txt` | 63 mục thay đổi (chưa commit) |
| Artifact | — | sitemap 16 URL / 48 `xhtml:link`; `dist/.htaccess`, `dist/robots.txt`, `dist/llms.txt`, `dist/og/default.png` có đủ |

## 2. Báo cáo A — vòng 1 (đối chiếu đặc tả & kiến trúc)

Bản đầy đủ: `docs/review/A.md`. Kết luận vòng 1: **BLOCK**.

| ID | Mức | Mô tả | Xử lý |
|---|---|---|---|
| A1 | major | Bỏ `v-onboarding` + tour QR dù S2 yêu cầu giữ | Chấp nhận → F1 khôi phục tour 6/8 bước + key `qr.tour.*` |
| A2 | major | Thiếu `src/styles/tokens.css` | Chấp nhận → F2 tạo file, F15 nối token vào màu/font |
| A3 | major | `.htaccess` không loại trừ `/assets`, `/images`, `/og` | Chấp nhận → F3 thêm rule + test |
| A4 | major | Link "Điều khoản" trong form QR là `href="#"` | Chấp nhận → F4 RouterLink `localePath('/dieukhoan')` |
| A5 | major | `email=''` làm khối Contribute không render (trang chủ chỉ 3 khối) | Chấp nhận → F5 luôn render section, chỉ ẩn nút |
| A6 | minor | Menu dùng `titleKey` dài; `nav.*` không dùng | Chấp nhận → F6 `nav.<id>` |
| A7 | minor | `DEFAULT_LOCALE` trùng `site.config` | Chấp nhận → F12 lấy từ config |
| A8 | minor | `applyBrand()` sửa chuỗi bản dịch khi nạp | Để sau (ghi nhận) |
| A9 | minor | `aria-controls` tab không khớp id panel | Chấp nhận → F7 |
| A10 | minor | 3 `aria-label` tiếng Anh hardcode | Chấp nhận → F8 key `common.*` |
| A11 | minor | `useSeo` thiếu tham số `locale` | Để sau |
| A12 | minor | Trang 404 phát canonical/hreflang tới URL không tồn tại | Chấp nhận → F9 `noindex`, bỏ canonical |
| A13 | minor | Route `/bai-viet` vs KT `/cong-cu` | Chấp nhận → F14 cập nhật KT |
| A14 | minor | Đường cũ không locale ra 404 | Chấp nhận → F10 redirect 5 slug cũ |
| A15 | minor | `index.html` còn comment `variants.css`, thiếu meta description | Chấp nhận → F11 |
| A16 | minor | KT khác dạng config | Để sau |
| A17 | minor | Prefill query QR ngoài S1–S9, không ghi deviations | Chấp nhận → F14 ghi báo cáo |
| A18 | minor | Thêm ngôn ngữ thứ ba cần >2 file | Để sau |
| A19 | minor | Báo cáo thiếu ghi chép bắt buộc | Chấp nhận → F14 |
| A20 | minor | `logoSource` là state trong QrForm | Để sau |
| A21 | minor | Locale khởi tạo hardcode `'vi'` | Chấp nhận → F12 |

## 3. Báo cáo B — vòng 1 (kiểm thử & bằng chứng)

Bản đầy đủ: `docs/review/B.md`. Kết luận vòng 1: **APPROVE** (0 blocking, 0 major, 11 minor).
5 phép thử "đổi một chỗ": 5/5 đạt. Các minor B-01…B-11 (gate grep sai pattern, link `href="#"`,
comment cũ, aria-label, test options→props, thiếu ghi chép báo cáo, warning injection, prefill
không ghi deviations, chưa có test nội dung `.htaccess`) đã được xử lý ở F4/F8/F11/F13/F14/F3,
trừ B-01/B-02/B-03 (sửa gate trong đặc tả) — để sau.

## 4. Vòng 2 — phản biện chéo

Bản đầy đủ: `docs/review/A-round2.md`, `docs/review/B-round2.md`.

- **A vòng 2: BLOCK** với 1 major mới **N1**: `tokens.css` có file nhưng không được tham chiếu
  (grep `var(--` = 0), `--color-primary` bị daisyUI ghi đè, thiếu token font. Minor: N2 (báo cáo
  mâu thuẫn), N3 (redirect client không 301), N4 (test tour stub wrapper).
- **B vòng 2: APPROVE**, cùng nội dung ở dạng minor B-12…B-15.
- Parent phân xử: chấp nhận N1 → **vòng sửa 2** (F15–F19): token đổi sang tiền tố `--dt-*`,
  `body { font-family: var(--dt-font-sans) }`, 17 chỗ `blue-600/700` đổi sang `var(--dt-...)`
  (14 file), thêm `tokens.spec.js` + test tour (6/8 bước, class `step_*`), cập nhật tài liệu, sửa
  2 comment lỗi thời, ghi nhận redirect client là tạm thời.

## 5. Bảng đồng thuận

| Nội dung | A | B | Parent | Kết quả |
|---|---|---|---|---|
| A1–A5 (5 major vòng 1) | closed | closed | accepted, đã sửa | Đóng |
| N1 / B-13 (tokens chưa có hiệu lực) | closed | closed | accepted, đã sửa vòng 2 | Đóng |
| N2/B-12, N4/B-15, B-14 | closed | closed | accepted, đã sửa | Đóng |
| N3 (redirect client, chưa 301) | agree (minor) | ghi nhận | để sau, ghi deviations | Không chặn |
| A8, A11, A16, A18, A20, B-01..B-03, B-16, B-17 | agree (minor) | ghi nhận | để sau | Không chặn |
| **Kết luận A (vòng 3)** | **APPROVE** | — | — | — |
| **Kết luận B (vòng 3)** | — | **APPROVE** | — | — |
| **Kết luận S10** | | | | **CHẤP THUẬN** |

Vòng 3: A xác nhận N1 closed thực chất (grep `var(--dt-` 17 dòng, `blue-600/700` = 0, CSS build
có `--dt-color-primary`), B chạy lại 42 test + build + 5 phép thử và thử mutation xoá
`.step_nangcao_7` → test fail đúng. Chi tiết: `docs/review/A-round3.md`, `docs/review/B-round3.md`.

## 6. 5 phép thử "đổi một chỗ" (B chạy độc lập, bản sao, đã hoàn nguyên)

| # | Phép thử | Kết quả |
|---|---|---|
| i | `site.config.name = 'DLTeamX'` → header, footer, `<title>` đổi | Đạt |
| ii | `site.config.defaultLocale = 'en'` → `/` chuyển `/en` | Đạt |
| iii | Thêm mục `nav.config.footer` + key 2 locale → footer có link, header không | Đạt |
| iv | `qr.constants.SIZE_DEFAULT = 300` → preview mặc định 300 | Đạt |
| v | Xoá 1 key khỏi `en.json` → `vitest run` fail đúng ở `i18n.spec.js` | Đạt |

## Số đo cuối

| Hạng mục | Baseline (370560a) | Hiện tại |
|---|---|---|
| Test | 1 file / 1 test | 8 file / 42 test |
| `index-*.js` | 607.132 B | 191.715 B |
| `index-*.css` | 96.914 B | 70.413 B |
| Số file thay đổi | — | 36 sửa (+132 / −3171), nhiều file mới |

## Việc còn lại (không chặn S10)

1. `site.config.email = ''` → nút Gửi công cụ / Báo lỗi / Góp ý đang ẩn; cần email thật.
2. Ảnh OG (`public/og/default.png`) và `public/images/hero.jpg` là ảnh tạm.
3. `.htaccess` và robots.txt chưa xác minh trên hosting thật (cần cPanel + tắt Cloudflare
   "Managed robots.txt").
4. Redirect 5 đường cũ đang là redirect phía client, chưa 301.
5. Minor để sau: A8, A11, A16, A18, A20, B-01..B-03, B-16, B-17 (token bo góc/màu phụ chưa có
   consumer, một số test khẳng định chuỗi cứng).
6. Chưa commit/push — chờ chủ nhân duyệt.
