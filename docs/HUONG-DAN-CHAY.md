# Hướng dẫn chạy DLTeam trên máy cá nhân (Windows & Linux)

Tài liệu để chạy thử bản đã cấu trúc lại (S0–S10) trên máy của bạn trước khi nhận xét.
Đúng với repo `/root/work/DLTeam`, commit gốc `370560a`, ngày 16/12/2026.

> Lưu ý quan trọng: code mới **chưa được commit/push** lên GitHub. Clone từ GitHub sẽ ra bản cũ
> (chỉ landing page). Muốn chạy bản mới phải lấy code từ sandbox (xem mục 1) hoặc chờ commit.

---

## 0. Yêu cầu chung

| Thành phần | Yêu cầu | Kiểm tra |
|---|---|---|
| Node.js | `^20.19.0` hoặc `>=22.12.0` (Vite 7 không chạy trên Node 18) | `node -v` |
| npm | đi kèm Node (npm 10+) | `npm -v` |
| Git | tuỳ chọn, chỉ cần khi clone/push | `git --version` |

Nếu Node cũ: cài bản LTS mới từ https://nodejs.org (khuyến nghị 22 LTS) hoặc dùng `nvm`:

- Linux: `nvm install 22 && nvm use 22`
- Windows: cài `nvm-windows` rồi `nvm install 22` / `nvm use 22`

Kiểm tra nhanh sau khi cài:

```bash
node -v     # v20.19+ hoặc v22.12+
npm -v
```

---

## 1. Lấy code về máy

### Cách A — từ sandbox (khuyến nghị khi code chưa push)

Bản code đang nằm trong sandbox tại `/root/work/DLTeam` (chưa tính `node_modules`, `dist`).
Trên máy host, thư mục này nằm trong home của sandbox Docker:

```
/home/ubuntu/.hermes/sandboxes/docker/default/home/work/DLTeam
```

Copy ra ngoài rồi mang sang Windows/Linux (scp, USB, hoặc nén lại):

```bash
# trên máy Linux/macOS có ssh vào host
rsync -a --exclude node_modules --exclude dist --exclude .git \
  <user>@<host>:/home/ubuntu/.hermes/sandboxes/docker/default/home/work/DLTeam/ ~/DLTeam/

# hoặc từ trong sandbox: nén nhanh
cd /root/work && tar --exclude=node_modules --exclude=dist --exclude=.git -czf DLTeam-src.tar.gz DLTeam
```

Giải nén trên Windows bằng 7-Zip/Explorer, trên Linux bằng `tar -xzf DLTeam-src.tar.gz`.
Lưu ý: bản copy này không có lịch sử git; nếu muốn có git thì làm thêm mục 1C.

### Cách B — khi code đã được push

```bash
git clone https://github.com/Phong-1206/DLTeam.git
cd DLTeam
git log --oneline -3      # kiểm tra có commit mới sau 370560a
```

### Cách C — muốn có git trên bản copy từ sandbox

```bash
cd ~/DLTeam
git init
git add -A
git commit -m "Bản cấu trúc lại S0–S10 (chạy thử)"
```

---

## 2. Cài dependency (giống nhau trên cả Windows và Linux)

Tại thư mục gốc dự án (nơi có `package.json`):

```bash
npm ci
```

- `npm ci` cài đúng theo `package-lock.json` (khoảng 30 giây, 500 gói).
- Nếu báo lỗi `package-lock.json ... out of date` (thường do sửa `package.json` thủ công) thì dùng
  `npm install` một lần, sau đó `npm ci` lại được.
- Windows: nếu PowerShell báo `npm.ps1 cannot be loaded because running scripts is disabled`, chạy
  một lần cho phiên hiện tại rồi thử lại:
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  ```
  (hoặc dùng Command Prompt / Git Bash).
- Windows: nên bật `git config --global core.autocrlf` không ảnh hưởng ở đây; dự án có
  `.editorconfig` và `.gitattributes` nên không cần cấu hình thêm.

---

## 3. Chạy chế độ phát triển (dev server)

```bash
npm run dev
```

Mở trình duyệt: **http://localhost:5173/vi**

- `/` sẽ tự chuyển sang `/vi` (ngôn ngữ mặc định là `vi`).
- Đổi sang tiếng Anh bằng nút **EN** góc phải header → URL đổi thành `/en`.
- Dừng server: `Ctrl + C`.
- Cổng 5173 bận: `npm run dev -- --port 5174`.
- Muốn mở từ điện thoại cùng mạng LAN: `npm run dev -- --host` (dùng IP máy tính, ví dụ
  `http://192.168.1.10:5173/vi`).

Dev server đã có sẵn SPA fallback, nên F5 ở `/vi/qr-code` không bị 404.

---

## 4. Chạy bản build giống production

Đây là bản gần nhất với khi đưa lên hosting (có `sitemap.xml`, `llms.txt`, `robots.txt`, `.htaccess`).

```bash
npm run build
npm run preview
```

Mở: **http://localhost:4173/vi**

- `npm run build` = `vite build` + `node scripts/gen-static.mjs` (sinh `dist/sitemap.xml`,
  `dist/llms.txt`). Nếu thiếu `dist/` hoặc registry rỗng, script dừng với exit 1.
- `npm run preview` phục vụ `dist/` ở cổng 4173, cũng có fallback SPA.
- Bản build phải xong trong ~12–15 giây, kết quả kỳ vọng (để đối chiếu):
  `index-*.js` khoảng **192 KB**, `index-*.css` khoảng **70 KB**, dòng
  `gen-static: 16 URL → dist/sitemap.xml`.

Kiểm tra file sinh ra:

```bash
# Linux
ls -l dist/sitemap.xml dist/llms.txt dist/robots.txt dist/og/default.png dist/.htaccess
grep -c "<url>" dist/sitemap.xml          # 16
grep -c "xhtml:link" dist/sitemap.xml     # 48

# Windows PowerShell
Get-ChildItem dist\sitemap.xml, dist\llms.txt, dist\robots.txt, dist\.htaccess
(Select-String -Path dist\sitemap.xml -Pattern "<url>" -AllMatches).Matches.Count   # 16
Get-Content dist\llms.txt -TotalCount 15
```

---

## 5. Chạy test

```bash
npm run test:unit -- --run
# hoặc ngắn hơn
npx vitest run
```

Kỳ vọng: **8 file / 42 test pass** (khoảng 30–40 giây). Không có `skip`, không `todo`.

- `npm run test:e2e` sẽ **không chạy được** nếu chưa cài trình duyệt Playwright
  (`npx playwright install chromium` — tải ~150 MB). Không cần cho lần chạy thử này.
- Chạy từng file, ví dụ: `npx vitest run src/__tests__/qr.spec.js`.
- Chế độ watch: `npm run test:unit`.

---

## 6. Windows — lưu ý riêng

| Vấn đề | Cách xử lý |
|---|---|
| PowerShell chặn `npm` (npm.ps1) | `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` hoặc dùng CMD / Git Bash |
| `&&` trong script `npm run build` | npm chạy script bằng `cmd.exe` nên `&&` vẫn chạy; không sửa script |
| Lỗi đường dẫn dài / khoá file khi `npm ci` | Đóng editor đang mở file trong `node_modules`, chạy lại; hoặc `npm install` |
| Firewall hỏi khi chạy `npm run dev` | Cho phép (Private network) nếu muốn thử từ điện thoại |
| `.htaccess` | Không dùng được trên Windows (Apache/IIS không đọc `.htaccess`); chỉ kiểm bằng `npm run preview` |
| Ký tự CRLF | Không ảnh hưởng; nếu thấy cảnh báo git CRLF thì bỏ qua |

---

## 7. Linux — lưu ý riêng

```bash
cd ~/DLTeam
npm ci
npm run dev -- --host        # tuỳ chọn: test từ máy khác trong LAN
npm run build && npm run preview
npx vitest run
```

- Nếu dùng `nvm`, nhớ `nvm use 22` trong mỗi terminal mới (hoặc `nvm alias default 22`).
- Port bận: `ss -ltnp | grep -E '5173|4173'` (hoặc `lsof -i :5173`) để tìm và dừng tiến trình.
- Test `.htaccess` trên Linux (tuỳ chọn, cần quyền cài gói):
  ```bash
  sudo apt install apache2        # hoặc dùng LiteSpeed / nginx tương ứng
  # trỏ DocumentRoot vào thư mục dist/ của dự án, bật mod_rewrite + AllowOverride All
  # rồi kiểm như mục 8.4
  ```
  Nếu không muốn cài Apache: dùng Docker image `php:apache`/`httpd:2.4` mount `dist/` vào
  `/var/www/html` (không bắt buộc cho lần chạy thử này).
- Bản thân dự án không dùng script shell riêng; mọi lệnh chạy qua npm, nên Linux và Windows
  dùng chung một quy trình.

---

## 8. Danh sách kiểm tra sau khi chạy (dùng để nhận xét)

Chạy `npm run dev` (hoặc `npm run preview`) rồi kiểm lần lượt. Ghi đánh dấu ✓/✗ vào cột cuối.

### 8.1 Điều hướng & ngôn ngữ

| # | Việc cần thử | Kỳ vọng | ✓/✗ |
|---|---|---|---|
| 1 | Mở `/` | chuyển sang `/vi` | |
| 2 | Mở trực tiếp `/vi/qr-code`, F5 | không 404, vẫn ở trang QR | |
| 3 | Mở `/en/qr-code` | nội dung tiếng Anh, URL giữ `/en/...` | |
| 4 | Bấm nút ngôn ngữ ở header | URL đổi `/vi` ↔ `/en`, nội dung đổi theo; thanh địa chỉ không bị mất đường dẫn | |
| 5 | Xem nguồn trang (F12 → Elements) | `<html lang="...">` đúng `vi`/`en` | |
| 6 | Mở `/vi/khong-ton-tai` | trang 404 của DLTeam, có nút về trang chủ, không có canonical | |
| 7 | Mở `/qr-code` (không có locale) | tự chuyển về `/vi/qr-code` | |
| 8 | Menu: Trang chủ / Tải xuống / QR / Tài liệu | nhãn ngắn, đúng thứ tự; mục sắp có hiện nhãn | |
| 9 | Footer: Điều khoản / Chính sách | bấm được, mở trang nội dung (bản nháp) | |
| 10 | Cỡ điện thoại (DevTools 390px) | menu hamburger mở/đóng được, không vỡ chữ | |

### 8.2 Trang chủ

| # | Việc cần thử | Kỳ vọng | ✓/✗ |
|---|---|---|---|
| 11 | Thứ tự khối | Hero → Công cụ → Bài viết → Cùng xây DLTeam | |
| 12 | Khối công cụ | 3 thẻ (QR, Tải xuống, Tài liệu), đúng nhãn "Sắp có" cho 2 mục sau | |
| 13 | Không còn rating / logo Google / Forbes / chữ "Thiết kế website" | không thấy ở đâu trên trang | |
| 14 | Ảnh hero | hiển thị (lấy từ `/images/hero.jpg`, không gọi Cloudinary) | |
| 15 | Khối "Cùng xây DLTeam" | hiện tiêu đề + mô tả; **chưa có nút** vì `site.config.email` đang rỗng | |
| 16 | Khối bài viết | 1 bài mẫu "Giới thiệu DLTeam", bấm vào đọc được | |

### 8.3 Công cụ QR (`/vi/qr-code`)

| # | Việc cần thử | Kỳ vọng | ✓/✗ |
|---|---|---|---|
| 17 | Tour hướng dẫn khi mở trang | hiện tour 6 bước (Cơ bản), có Tiếp tục/Quay lại/Hoàn tất | |
| 18 | Chọn từng loại trong 14 loại | ô nhập đổi placeholder/kiểu theo loại | |
| 19 | Nhập `https://dlteam.io.vn` | mã QR hiện ra ở khung xem trước | |
| 20 | Tab Nâng cao | mở được; có tour 8 bước cho phần nâng cao | |
| 21 | Đổi kiểu (6 kiểu), màu, màu nền, kích thước | QR thay đổi tương ứng | |
| 22 | Chọn logo: không dùng / media / tải ảnh lên | QR chèn logo đúng; upload từ máy hoạt động | |
| 23 | Định dạng PNG / JPG / SVG / PDF | tải về được file đúng định dạng, tên `dlteam-qr.*` | |
| 24 | Link điều khoản cạnh ô nhập | bấm vào mở `/vi/dieukhoan` (không còn `#`) | |
| 25 | URL chia sẻ: mở `/vi/qr-code?data=https://dlteam.io.vn&style=dots` | trang tự điền dữ liệu và kiểu QR | |
| 26 | Đổi ngôn ngữ khi đang ở trang QR | toàn bộ chữ đổi theo, không sót tiếng Việt ở bản `en` | |

### 8.4 Bản build / hosting (nếu thử `npm run preview`)

| # | Việc cần thử | Kỳ vọng | ✓/✗ |
|---|---|---|---|
| 27 | `grep -c "<url>" dist/sitemap.xml` | 16; có `xhtml:link` alternate vi/en/x-default | |
| 28 | `dist/llms.txt` | có `# DLTeam`, mục `## Tools`, liệt kê `qr-code` + tham số | |
| 29 | `dist/robots.txt` | có `Sitemap:` và `Allow: /` cho GPTBot, ClaudeBot, Google-Extended, PerplexityBot | |
| 30 | `dist/.htaccess` | tồn tại, có rule www→apex 301, loại trừ `/assets|/images|/og/`, fallback `[L]` | |
| 31 | F12 → Elements khi ở `/vi/qr-code` | có `canonical` tuyệt đối + 2 `hreflang` (vi, en) + JSON-LD | |
| 32 | Dán link lên Facebook/Zalo (sau khi đưa lên hosting) | có ảnh xem trước (OG) | |

> Trên hosting thật còn 2 việc riêng: upload **nội dung `dist/`** (không phải cả thư mục dự án),
> và tắt "Managed robots.txt" trong Cloudflare để file `robots.txt` của mình có hiệu lực.

---

## 9. Lỗi thường gặp

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `Vite requires Node.js version 20.19+ or 22.12+` | Node cũ | Nâng Node lên 22 LTS |
| `npm ci` báo lock không khớp | `package.json` bị sửa tay | `npm install` một lần rồi `npm ci` lại |
| Trắng trang, console báo `Failed to resolve module` | Chưa chạy `npm ci` hoặc thiếu `node_modules` | Xoá `node_modules` và `npm ci` lại |
| Mở `/vi/qr-code` trực tiếp ra 404 | Đang xem bằng server tĩnh không có fallback (ví dụ `python -m http.server`) | Dùng `npm run dev` hoặc `npm run preview`; trên hosting cần `.htaccess` |
| `npm run build` không sinh `sitemap.xml` | Chạy `vite build` trực tiếp thay vì `npm run build` | Dùng `npm run build` (gồm cả bước sinh file tĩnh) |
| Test báo `[Vue warn]` | Không có ở bản hiện tại; nếu thấy, kiểm tra có sửa gì trong `src/__tests__` | Chạy lại `npx vitest run` từ thư mục gốc dự án |
| Ảnh hero/OG không hiện | `public/images/hero.jpg`, `public/og/default.png` chưa được copy khi lấy code thủ công | Đảm bảo đã copy cả thư mục `public/` |
| Trang hiện tiếng Việt khi mở `/en/...` lần đầu | Chưa xảy ra ở bản hiện tại (đã xử lý theo pathname); nếu gặp, báo lại kèm URL | — |
| Cổng 5173/4173 đã bị dùng | Tiến trình cũ còn chạy | `npm run dev -- --port 5174` hoặc tắt tiến trình cũ |

---

## 10. Khi cần build để đưa lên hosting (cPanel)

```bash
npm ci
npm run build
```

Sau đó upload **toàn bộ nội dung** `dist/` vào `public_html/` (kể cả file ẩn `.htaccess`).
Không upload `node_modules/`, `src/`, `docs/`, `package.json`.

Kiểm tra sau khi upload (đã có domain trỏ về hosting):

```bash
curl -I https://dlteam.io.vn/vi/qr-code        # 200
curl -I https://www.dlteam.io.vn/               # 301 → https://dlteam.io.vn/
curl -s https://dlteam.io.vn/sitemap.xml | head
curl -s https://dlteam.io.vn/robots.txt
curl -s https://dlteam.io.vn/llms.txt | head
```
