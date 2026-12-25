# Hướng dẫn deploy lên hosting + SEO + kéo traffic + cho agent truy cập

Áp dụng cho bản S0–S10 (repo `/root/work/DLTeam`, commit gốc `370560a`).
Hosting: shared hosting cPanel, DNS/Cloudflare đứng trước. Không có backend.

---

## 1. Trạng thái hiện tại: cái gì đã có, cái gì còn thiếu

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| `sitemap.xml` 16 URL, alternate vi/en/x-default | Có (sinh khi build) | Gồm home, 3 công cụ, 2 pháp lý, danh sách bài, từng bài |
| `robots.txt` cho phép GPTBot/ClaudeBot/Google-Extended/PerplexityBot | Có (file tĩnh) | Cloudflare đang có "Managed robots.txt" — phải tắt |
| `canonical`, `hreflang` vi/en/x-default, JSON-LD | Có (đặt bằng JS lúc trang chạy) | Xem mục 4: HTML gốc chưa có nội dung |
| `llms.txt` mô tả site + công cụ + tham số | Có (sinh khi build) | 42 dòng |
| URL chia sẻ `?data=&style=&color=&bg=&size=&format=` | Có (chỉ đọc, prefill form) | Agent có thể dựng link, chưa gọi được API để lấy ảnh |
| Ảnh OG 1200×630 | Có (ảnh tạm) | `/og/default.png` |
| **Nội dung trong HTML gốc** | **Chưa có — SPA client-side** | `dist/index.html` chỉ có `<div id="app"></div>`. Đây là điểm yếu lớn nhất cho cả SEO và agent |
| `/openapi.json`, `/mcp`, API sinh QR | Chưa có | Cần backend/Worker; xem mục 6 |
| Nội dung bài viết | 1 bài mẫu | Cần thêm để có traffic |
| Analytics | Chưa có | Xem mục 5 |

> Kết luận ngắn: phần **hạ tầng SEO/agent đã dựng xong và đúng**, nhưng **nội dung đang được vẽ bằng
> JavaScript**. Googlebot có thể render JS (chậm và kém ổn định hơn), còn Bing, đa số bot khác và
> các agent đọc web bằng HTTP không render JS sẽ chỉ thấy trang trống. Việc ưu tiên số 1 sau khi
> deploy là **prerender ra HTML tĩnh** (mục 6.1 — đã làm) — giải quyết cả SEO và agent cùng lúc.

---

## 2. Deploy lên cPanel — từng bước

### Bước 1: build trên máy

```bash
npm ci
npm run build
```

Kỳ vọng: build xong ~12–15s, có dòng `gen-static: 16 URL → dist/sitemap.xml`.
Kiểm nhanh trước khi upload:

```bash
ls dist/sitemap.xml dist/llms.txt dist/robots.txt dist/.htaccess dist/og/default.png
```
Thiếu `.htaccess` (file ẩn) thì không tải lên được → sẽ không có fallback SPA.

### Bước 2: nén đúng nội dung `dist/` (kể cả file ẩn)

- Linux:
  ```bash
  cd dist && tar -czf ../dlteam-dist.tar.gz . && cd ..
  ```
- Windows (PowerShell):
  ```powershell
  Compress-Archive -Path dist\* -DestinationPath dlteam-dist.zip
  ```
  Lưu ý `Compress-Archive` có thể bỏ file ẩn `.htaccess` → sau khi giải nén trên cPanel phải upload
  riêng `.htaccess` bằng File Manager (bật **Show Hidden Files** ở Settings).
- Không đưa `node_modules/`, `src/`, `docs/`, `package.json` lên hosting.

### Bước 3: sao lưu site cũ rồi upload

1. cPanel → **File Manager** → vào `public_html/`.
2. Chọn tất cả → **Compress** để có bản backup (ví dụ `backup-2026-12-16.zip`) rồi để ra ngoài
   `public_html` (ví dụ thư mục `backups/` ngang cấp, hoặc tải về máy).
3. Xoá nội dung cũ trong `public_html/` (bản landing cũ: `index.html`, `assets/`, `public/`, …).
4. **Upload** file nén vừa tạo → **Extract** ngay trong `public_html/`.
5. Kiểm tra cấu trúc sau khi giải nén: phải thấy `index.html`, `assets/`, `images/`, `og/`,
   `favicon.ico`, `sitemap.xml`, `llms.txt`, `robots.txt`, `.htaccess` **ngay tại `public_html/`**
   (không phải nằm trong thư mục con `dist/`).

### Bước 4: quyền file

- File: `644`. Thư mục: `755`. Riêng `.htaccess`: `644`.
- cPanel File Manager → chọn → **Permissions**.

### Bước 5: SSL + redirect chuẩn

- cPanel → **SSL/TLS Status** → **Run AutoSSL** để chắc chắn có cert cho `dlteam.io.vn` và `www`.
- Trong `.htaccess` đã có rule `www` → `dlteam.io.vn` (301). Nếu hosting không rewrite được, bật
  thêm **Force HTTPS Redirect** trong cPanel.
- Kiểm tra: `http://` phải 301 sang `https://`, `www.` phải 301 về tên miền chính.

### Bước 6: Cloudflare (rất quan trọng, dễ làm hỏng)

| Thiết lập | Giá trị | Lý do |
|---|---|---|
| **Managed robots.txt** (Security → Bots) | **TẮT** | Đang bật thì Cloudflare tự sinh `robots.txt` và chặn GPTBot/ClaudeBot → file `robots.txt` của mình bị ghi đè |
| Bot Fight Mode | Tắt (hoặc bật "Verified bots allowed") | Bật sẽ chặn cả bot đọc hợp lệ |
| SSL/TLS mode | Full (strict) | Có cert ở origin |
| Rocket Loader | Tắt | Trì hoãn/viết lại JS, dễ làm hỏng app Vue |
| Brotli | Bật | Nhẹ hơn khi tải |
| Caching → Cache Rules | Mặc định; có thể cache `/assets/*`, `/images/*`, `/og/*` lâu; **không** cache `.html` quá lâu | HTML phải cập nhật khi deploy |
| Always Use HTTPS | Bật | |
| HSTS | Bật sau khi đã chắc HTTPS ổn | |

Sau khi tắt Managed robots.txt, đợi 1–2 phút rồi kiểm:
```bash
curl -s https://dlteam.io.vn/robots.txt | head -20
```

### Bước 7: kiểm tra sau deploy (bắt buộc)

```bash
curl -I https://dlteam.io.vn/vi/qr-code        # 200
curl -I https://dlteam.io.vn/vi/khong-ton-tai  # 200 (trang 404 của app) — không được là 404 của server
curl -I https://www.dlteam.io.vn/              # 301 → https://dlteam.io.vn/
curl -I https://dlteam.io.vn/qr-code           # 200 rồi JS chuyển /vi/qr-code
curl -s https://dlteam.io.vn/sitemap.xml | head -12
curl -s https://dlteam.io.vn/llms.txt | head -10
curl -s -A "GPTBot" -o /dev/null -w "%{http_code}\n" https://dlteam.io.vn/vi/qr-code   # 200
curl -s -A "ClaudeBot" -o /dev/null -w "%{http_code}\n" https://dlteam.io.vn/vi/qr-code # 200
```

Nếu `/vi/khong-ton-tai` trả 404 của server (không phải trang 404 của DLTeam) → `.htaccess` chưa
được upload hoặc hosting không cho `RewriteRule` (gọi hỗ trợ nhà cung cấp bật mod_rewrite/AllowOverride).

---

## 3. SEO sau deploy — checklist

### 3.1 Việc phải làm ngay (ngày deploy)

1. **Google Search Console** (https://search.google.com/search-console):
   - Thêm tài sản loại **Domain**: `dlteam.io.vn` → xác minh bằng bản ghi DNS TXT (làm trong
     Cloudflare DNS, nhanh và không bị ảnh hưởng khi đổi hosting).
   - Nếu không thêm được DNS: dùng loại **URL prefix** `https://dlteam.io.vn/`.
   - **Sitemaps** → gửi `https://dlteam.io.vn/sitemap.xml`.
   - **URL Inspection** → dán 4 URL chính, bấm **Request indexing**:
     `/vi/`, `/en/`, `/vi/qr-code`, `/en/qr-code`.
2. **Bing Webmaster Tools** (https://www.bing.com/webmasters): đăng nhập, **Import từ Google Search
   Console** (1 nút), gửi sitemap. Bing dùng cho cả ChatGPT/Copilot search nên quan trọng với
   mục tiêu agent.
3. Kiểm tra **Rich Results Test** (https://search.google.com/test/rich-results) cho
   `https://dlteam.io.vn/vi/` và `/vi/qr-code` để xem JSON-LD (`WebSite`, `WebApplication`) pars
   được không.
4. Kiểm tra `robots.txt` trên production sau khi tắt Managed robots.txt (mục 2, bước 6).
5. Xác minh hreflang: xem nguồn trang (F12 → Elements) ở `/vi/qr-code` và `/en/qr-code`, phải có
   `link rel="alternate" hreflang="vi|en|x-default"` trỏ đúng URL tuyệt đối.

### 3.2 Nguyên tắc để Google index được cả 2 ngôn ngữ

- Mỗi ngôn ngữ một URL: `/vi/...`, `/en/...` — đã đúng (không dùng nút đổi ngôn ngữ kiểu JS).
- `hreflang` có cả `x-default` trỏ về `/vi/...` — đã có.
- Trang 404 phải trả về trang 404 thương hiệu, **không** phát canonical, có `noindex` — đã có.
  Lưu ý: vì là SPA, trạng thái HTTP của URL không tồn tại đang là **200** (soft-404) — Google có
  thể coi là "đã lưu nhưng bị loại". Muốn 404 thật (tốt hơn cho SEO) thì cần prerender (mục 6.1)
  hoặc rule trả 404 cho đường dẫn không khớp; không chặn deploy, nhưng nên xử lý khi làm prerender.
- Không có trang nào trả 200 mà nội dung rỗng với Googlebot — **đây là điều cần sửa (mục 6.1)**.

### 3.3 Việc nên làm trong 1–2 tuần

- Prerender HTML tĩnh (mục 6.1) — ưu tiên số 1.
- Thêm `FAQPage` JSON-LD cho trang công cụ (câu hỏi kiểu "Tạo QR code có logo bằng cách nào?") →
  dễ lên kết quả giàu thông tin.
- Tạo trang "Giới thiệu" (`/vi/gioi-thieu`) và `About` JSON-LD cùng liên kết mạng xã hội trong
  `site.config.socials` (hiện rỗng) để tăng độ tin cậy.
- Thêm trang `/vi/taixuong`, `/vi/tailieu` nội dung thật khi có công cụ — đừng để `soon` lâu.

---

## 4. Tăng lượng truy cập — kế hoạch thực tế

SEO chỉ có kết quả khi có nội dung để index. Hiện site có 2 trang "dùng được" (chủ, QR) + 1 bài
mẫu → chưa đủ chất liệu. Thứ tự hiệu quả:

1. **Nội dung theo truy vấn thật** (1–2 bài/tuần, mỗi bài 700–1.500 từ, vi + en):
   - Trước khi viết, mở Google Search Console → **Queries** (sau 2–4 tuần có dữ liệu); hoặc đoán
     theo người dùng VN: "tạo mã qr wifi", "qr code có logo", "tạo qr code pdf", "qr code google
     form", "tạo mã qr thanh toán".
   - Mỗi bài trả lời một câu hỏi cụ thể + có ví dụ dùng công cụ QR (link tới `/vi/qr-code?data=...`).
2. **Mỗi bài là một cửa vào cho cả 2 ngôn ngữ** — viết cả `vi` và `en` trong cùng mục
   `content/articles` (slug giống nhau, hai bản dịch), sitemap đã tự sinh cặp hreflang.
3. **Liên kết nội bộ**: mỗi bài trỏ về công cụ QR; trang công cụ trỏ về bài liên quan; trang chủ
   trỏ tới cả hai.
4. **Chia sẻ**: đăng link công cụ lên các nhóm Facebook/Zalo học tập, cộng đồng dev; gửi bài lên
   Reddit r/VietNam, dev.to, GitHub profile README. Không spam — mỗi nơi một bài đúng chủ đề.
5. **Đo lường**: cài Cloudflare Web Analytics (không cookie, chỉ dán 1 thẻ script vào
   `index.html` sau khi tạo site trong dashboard Cloudflare) — có số liệu mới biết bài nào hiệu quả.
   Không dùng Google Analytics trừ khi thật cần (phải thêm cookie consent, phức tạp pháp lý).
6. **Đo đúng chỉ số** sau 4 tuần: Search Console → Hiệu suất (impressions, clicks, CTR, vị trí
   trung bình) + số URL được index; Cloudflare Analytics → số lượt xem trang.
7. **Sửa theo dữ liệu**: bài có impression nhưng CTR thấp → viết lại title/description; bài không
   có impression → chủ đề sai hoặc chưa được index (kiểm URL Inspection).

Điều **không** nên làm: mua backlink, viết nội dung mỏng kiểu "10 công cụ hay nhất" chung chung,
nhồi từ khoá, đăng nội dung tự động bằng AI mà không kiểm chứng.

---

## 5. Agent có truy cập và dùng được website không?

Trả lời ngắn: **hiện tại agent đọc được mô tả site nhưng chưa gọi được công cụ ra kết quả.**

| Việc agent muốn làm | Hiện tại |
|---|---|
| Biết site có gì, công cụ nào, tham số gì | **Được** — đọc `/llms.txt` (42 dòng: 3 công cụ + tham số QR + bài viết), `/sitemap.xml` |
| Tìm kiếm/snippet | **Được một phần** — Google/Bing đã có sitemap; bot đọc HTTP không chạy JS sẽ thấy trang trống (mục 6.1) |
| Mở trang để đọc nội dung bài viết | **Chưa** với bot không render JS; **được** với agent có trình duyệt (headless) |
| Tạo QR từ dữ liệu và nhận ảnh/file | **Chưa** — hiện QR sinh trong trình duyệt, không có API |
| Dựng link để người dùng mở sẵn | **Được** — `/vi/qr-code?data=...&style=...&color=...&bg=...&size=...&format=...` |
| Biết đâu là trang chính thức | **Được** — `robots.txt` có `Sitemap`, `llms.txt` có URL đầy đủ, JSON-LD `WebSite` |

Những gì đã đúng và nên giữ: `robots.txt` cho phép GPTBot/ClaudeBot/Google-Extended/PerplexityBot;
`llms.txt` mô tả tham số công cụ; URL chia sẻ; JSON-LD; `sitemap.xml` có alternate ngôn ngữ.

### 5.1 Việc cần làm để agent dùng được thật

Theo thứ tự chi phí tăng dần:

1. **Prerender HTML tĩnh** (mục 6.1) — bắt buộc, lợi cả SEO lẫn agent, chi phí thấp.
2. **Endpoint sinh QR** trả kết quả trực tiếp, không cần trình duyệt:
   `GET /api/qr.svg?data=...&style=...&size=...` trả `image/svg+xml` (hoặc PNG).
   Có thể làm bằng Cloudflare Worker (miễn phí tới 100k request/ngày) dùng thư viện `qrcode`
   hoặc gọi sang worker từ chính trang; shared hosting PHP cũng làm được nhưng Worker nhanh hơn.
3. **`/openapi.json`** mô tả endpoint trên (tên, tham số, ví dụ) + `/llms.txt` thêm dòng trỏ tới
   OpenAPI.
4. **MCP server** ( `/mcp` ) bọc endpoint vừa rồi thành tool `qr.generate`, `qr.styles` để agent
   gọi như tool; cần biết `inputs` đã có sẵn trong `tools.registry.js`.
5. Tuỳ chọn: nếu muốn agent tìm site thay vì được đưa link, đảm bảo bot search được (mục 3.1 Bing).

Không nên để bot nào cũng gọi được API: đặt rate limit theo IP ở Cloudflare và không trả dữ liệu
riêng tư (hiện không có).

---

## 6. Hai việc kỹ thuật lớn nhất nên làm tiếp

### 6.1 Prerender ra HTML tĩnh (ĐÃ LÀM)

Vấn đề cũ: `dist/index.html` chỉ có `<div id="app"></div>`. Giờ mỗi URL có HTML thật:

- `scripts/prerender.mjs` render 16 URL bằng `src/entry-server.js` (Vue SSR, không cần Chromium)
  → ghi `dist/vi/.../index.html`, `dist/en/.../index.html`, `dist/404.html`, `dist/spa.html`.
- `npm run build` chạy tự động: `vite build` → `vite build --ssr` → `prerender` → `gen-static`.
- Trình duyệt vẫn `createApp` bình thường (không hydrate) nên không có lỗi hydration mismatch.
- `.htaccess`: rule 4 phục vụ file HTML tĩnh đã prerender, rule 5 fallback `/spa.html` (vỏ SPA rỗng)
  cho URL chưa prerender; URL lạ vẫn do SPA render trang 404 (chưa phải 404 thật).
- `qrcode-vue3` cần `ssr.noExternal` trong `vite.config.js` (chỉ có ESM ở trường `module`).

Kiểm sau khi deploy:
```
curl -s https://dlteam.io.vn/vi/qr-code | grep -o "<title>[^<]*</title>"   # Tạo QR - Code Miễn Phí
curl -s https://dlteam.io.vn/vi/qr-code | grep -c "<h1"                      # >= 1
curl -s https://dlteam.io.vn/en/qr-code | grep -o 'rel="canonical"[^>]*'
```

Việc còn lại (nếu muốn): trả 404 thật cho URL lạ (`ErrorDocument 404 /404.html` trong
`.htaccess`), hoặc chuyển Astro (Đợt 6 trong KT) khi cần tối ưu hơn nữa.

### 6.2 API + MCP cho agent

Như mục 5.1. Ước lượng: Worker sinh SVG QR + `openapi.json` (~1 buổi), `/mcp` bọc tool (~1 buổi).
Cần chủ nhân quyết trước khi làm vì đây là phần cần tài khoản Cloudflare/hạ tầng mới.

---

## 7. Sau deploy cần theo dõi gì

| Mốc | Việc | Dấu hiệu tốt |
|---|---|---|
| Ngày 0 | GSC nhận sitemap, Request indexing 4 URL | Trạng thái "Đã phát hiện" |
| Sau 3–7 ngày | Kiểm `Site:dlteam.io.vn` trên Google | Thấy `/vi/` và `/vi/qr-code` |
| Sau 2 tuần | GSC → URL bị loại khỏi index | Không có "Đã lưu nhưng bị loại" do noindex |
| Sau 4 tuần | GSC → Hiệu suất | Có impression cho từ khoá chủ đề |
| Mỗi lần deploy | Chạy bộ `curl` ở mục 2 bước 7 | 200/301 đúng, `robots.txt` là của mình |

---

## 8. Lỗi deploy hay gặp

| Lỗi | Hậu quả | Cách xử lý |
|---|---|---|
| Quên upload `.htaccess` | Mở trực tiếp `/vi/qr-code` → 404 | Upload lại, bật Show Hidden Files, kiểm `curl -I` |
| Upload cả thư mục `dist/` vào `public_html/dist/` | Site ở `/dist/` thay vì gốc | Giải nén sao cho file nằm ngay `public_html/` |
| Để Managed robots.txt bật | robots của mình bị ghi đè, chặn bot | Tắt trong Cloudflare; `curl` kiểm lại |
| Bật Rocket Loader | Trắng trang/JS lỗi | Tắt |
| Cache HTML quá lâu ở Cloudflare | Deploy mới không thấy đổi | Purge cache sau khi upload |
| Không gửi sitemap | Google tìm chậm | GSC → Sitemaps |
| Chờ hoài không thấy index mà không request indexing | Trang mới có thể mất 1–2 tuần | Request indexing 4 URL chính |
| Chưa tắt chế độ lưu cache cũ trong trình duyệt | Thấy bản cũ | Ctrl+Shift+R / DevTools Disable cache |

---

## 9. Checklist deploy hoàn tất

- [ ] `npm run build` xanh, có `gen-static: 16 URL`
- [ ] Upload đúng nội dung `dist/` (kể cả `.htaccess`) vào `public_html/`
- [ ] Site cũ đã backup ở nơi khác
- [ ] `curl -I /vi/qr-code` = 200; `/vi/khong-ton-tai` = 200 (trang 404 của app)
- [ ] `www` → `dlteam.io.vn` = 301; `http` → `https` = 301
- [ ] `robots.txt` là của mình (có `Sitemap:` + `Allow` cho GPTBot/ClaudeBot)
- [ ] `sitemap.xml` 16 URL, `llms.txt` truy cập được
- [ ] `curl -A GPTBot` và `curl -A ClaudeBot` = 200
- [ ] GSC nhận domain, sitemap, 4 URL chính đã Request indexing
- [ ] Bing Webmaster import từ GSC
- [ ] Rich Results Test đọc được JSON-LD trang chủ + trang QR
- [ ] Cloudflare: tắt Managed robots.txt, tắt Rocket Loader, SSL Full strict
- [ ] Ảnh OG hiện khi dán link (kiểm bằng https://developers.facebook.com/tools/debug/)
- [ ] Mở `/vi/qr-code` trên điện thoại thật, tạo QR + tải file PNG/SVG ổn
