# Cấu trúc lại website DLTeam — tài liệu kiến trúc

Tài liệu này mô tả **hiện trạng code**, **cấu trúc đích**, và **từng thay đổi cụ thể** để website
dlteam.io.vn tái sử dụng được, đổi một chỗ là các chỗ khác theo, và mở đường cho cả người dùng
thật lẫn agent (MCP/API).

Đọc tài liệu này khi: thêm trang mới, thêm công cụ mới, đổi menu/màu/ngôn ngữ, hoặc khi không
nhớ một file nào đó để làm gì.

Trạng thái: **bản kế hoạch, chưa có code nào được viết.** Mọi tên file/thư mục bên dưới là đề
xuất, chưa tồn tại trong repo.

- Repo: https://github.com/Phong-1206/DLTeam (nhánh `main`, commit `370560a`)
- Stack hiện tại: Vue 3 + Vite 7 + vue-router 4 (history mode) + vue-i18n 11 + Tailwind 4 +
  daisyUI 5 + Flowbite + Preline + qrcode-vue3
- Hosting: shared hosting (cPanel, sửa được `.htaccess`), đứng sau Cloudflare, **không có backend**
- Quyết định nền tảng đã chốt ngày 15/12/2026 — xem §12
- Ngôn ngữ: vi + en, chuyển bằng localStorage, không đổi URL (hiện trạng; đã chốt đổi sang URL-based — §12)

---

## 1. Kết luận ngắn

Website hiện tại chia sai tầng. Header, Footer, menu, logo, thông tin site, key i18n, meta SEO
đang nằm rải rác và **bị sao chép ở nhiều nơi**:

- `link_ref` (menu) được khai báo **2 lần**: `src/App.vue` và `src/components/Header.vue`.
- `link_href_footer` khai báo trong `App.vue` nhưng `provide()` bị comment, nên không ai dùng.
- `Header` + `Footer` được import và bọc lại thủ công trong **từng view** (4 view), không có layout.
- `logo_web.vue` bị import 2 lần trong cùng một file (`Header.vue` dòng 3 và 4), đường dẫn logo
  hardcode `/src/assets/logo.svg` — đường dẫn này **sai khi build production**.
- Meta SEO (`useHead`) khai báo riêng trong từng view, nội dung tiếng Việt hardcode, không i18n.
- Chữ tiếng Việt hardcode trong template ở 4 file, trong khi bản `en` vẫn hiện nguyên tiếng Việt.
- Cấu hình dùng chung (danh sách loại QR, style QR, thông tin liên hệ) nhét trong `App.vue` rồi
  `provide`/`inject` — mọi thứ phụ thuộc vào component gốc.

Hệ quả: thêm một mục menu phải sửa 2 file; đổi logo phải sửa 1 file nhưng sai đường dẫn; đổi
title trang phải sửa đúng view; thêm ngôn ngữ thứ ba phải sửa cả component.

Mục tiêu của lần cấu trúc lại:

1. **Một nguồn sự thật duy nhất** cho: thông tin site, menu, danh sách công cụ, bản dịch, màu sắc.
2. **Layout tách khỏi trang**: Header/Footer chỉ khai báo một lần, trang chỉ khai báo nội dung riêng.
3. **Mỗi công cụ là một thực thể** (registry), từ đó sinh ra route, menu, SEO, và endpoint MCP —
   thêm công cụ mới là thêm một mục vào registry, không sửa 5 nơi.
4. **Máy đọc được**: mỗi URL là HTML thật, có `sitemap.xml`, `llms.txt`, `openapi.json`, JSON-LD.

---

## 2. Bản đồ code hiện tại

Đường dẫn tính từ gốc repo.

| File | Vai trò thực tế | Vấn đề |
|---|---|---|
| `index.html` | Vỏ HTML | `<html lang="">` rỗng; `<title>Vite App</title>`; nạp `./node_modules/preline/dist/preline.js` — trên production URL này **trả 404** nhưng vẫn tốn 1.1s chờ; nạp `@tailwindplus/elements` từ CDN; favicon trỏ `/src/assets/logo.svg` |
| `src/main.js` | Khởi tạo app | Nạp cả `preline` và `flowbite` và `daisyui` (3 thư viện UI chồng nhau); locale mặc định `'en'`; `fallbackLocale: 'vi'` (ngược); `keySeparator:false` |
| `src/App.vue` | "God component" | Chứa menu header, menu footer, 14 loại QR, logic locale; `provide('link_header')`, `provide('list_qr')`; phần lớn code không dùng tới |
| `src/router/index.js` | Route | Có `/about` và `/test` (rác); route trỏ tới view đang là trang 404 |
| `src/components/Header.vue` | Header + chuyển ngôn ngữ | Menu khai báo trùng với `App.vue`; `setLanguage()` bị đảo logic (bấm `vi` thì set `en`); nút mobile dùng `data-collapse-toggle` của Flowbite nên phụ thuộc JS bên ngoài; `<a href>` thay vì RouterLink → full reload |
| `src/components/Footer.vue` | Footer | Nhận menu qua `inject('link_header')` từ App; chứa 1 khối SVG logo khổng lồ đã comment (~15KB rác) |
| `src/components/Hero.vue` | Khối hero trang chủ | Rating 4.1/4.8 và "4k+ users" hardcode trong template, kèm logo Google/Forbes; 2 nút CTA đều `href="#"` |
| `src/components/Explore.vue` | Lưới 4 tính năng | 4 khối HTML lặp lại gần y hệt (chỉ khác icon + key i18n) → đúng chỗ cần `v-for` |
| `src/components/Description.vue` | Section "Work with us" | Chưa từng được dùng (import bị comment); nội dung placeholder |
| `src/components/Contact.vue` | Form liên hệ | Chưa từng được dùng; chữ Việt hardcode |
| `src/components/Gioi_thieu.vue` | Trang giới thiệu | **Không ai import** — code chết |
| `src/components/QRCode.vue` | Toàn bộ công cụ QR (725 dòng) | 1 file gánh: form 14 loại input, chọn style, màu, logo, kích thước, xuất file, onboarding; chữ Việt hardcode; state đặt tên tiếng Việt lẫn tiếng Anh |
| `src/components/CreateQR.vue` | Khối preview + tải file | Trùng logic state với `QRCode.vue`; nhận 6 props nhưng tự khai báo thêm state riêng; chữ Việt hardcode; `value="dev.ttp"` hardcode |
| `src/components/HelloWorld.vue`, `icons/*` | Template Vite mặc định | Rác, không dùng |
| `src/composables/Page404.vue` | Trang "đang bảo trì" | Nằm trong `composables/` (sai chỗ — nó là view); dùng làm nội dung cho `/taixuong` và `/tailieu`; chữ đã dịch cứng sang tiếng Việt |
| `src/composables/logo_web.vue` | Logo + link chủ | `composables/` là chỗ của hook, không phải component; đường dẫn logo `/src/assets/...` sai khi build |
| `src/views/HomeView.vue` | Trang chủ | Bọc Header/Hero/Explore/Footer; `useHead` viết cứng tiếng Việt, og:image đường dẫn tương đối |
| `src/views/QRCodeView.vue` | Trang QR | Bọc Header/QRCode, **không có Footer** (khác các trang còn lại); `useHead` viết cứng |
| `src/views/DownloadView.vue`, `TailieuView.vue` | 2 trang "bảo trì" | Chỉ render `Page404` |
| `src/views/AboutView.vue`, `TestView.vue` | Rác | "This is an about page" |
| `public/language/{vi,en}.json` | Bản dịch | Phẳng, 59 key, tên key trộn (`header_link_ref_trang_chu`, `qrcode_nc_des_logo_10`); đọc qua `import` từ `public/` (sai chỗ: `public` là file phục vụ tĩnh, không phải module) |
| `public/images/*` | Icon mạng xã hội, ảnh QR | Lẫn `.png/.webp/.avif`; không có og-image |
| `src/assets/main.css` | CSS gốc | Import Tailwind + flowbite theme + preline variants + daisyUI (chồng 3 hệ) |
| `tailwind.config.js` | Cấu hình Tailwind | Có `flowbitePlugin`, nhưng Tailwind 4 dùng CSS-first → file này **không được nạp ở đâu cả** |
| `e2e/vue.spec.js`, `src/components/__tests__/HelloWorld.spec.js` | Test mẫu | Test mặc định của template, không kiểm tra gì của DLTeam |

Số liệu: 73 file, ~3.0 MB (chưa tính `node_modules`). Code thật dùng cho sản phẩm chỉ khoảng
10 file; phần còn lại là template, rác, và code chết.

---

## 3. Nguyên tắc: bốn nguồn sự thật duy nhất

Đây là phần quan trọng nhất của tài liệu. Mọi thay đổi sau này phải giữ bốn nguyên tắc này.

**N1. Thông tin site** — tên, domain, mô tả, email, mạng xã hội, năm bản quyền, locale mặc định,
danh sách locale. Chỉ tồn tại trong `src/config/site.config.js`. Không component nào được viết
chuỗi "DLTeam" hay "dlteam.io.vn" trực tiếp, trừ khi đó là nội dung văn bản có chủ đích.

**N2. Điều hướng** — menu chính, menu footer, menu phụ trong trang công cụ. Chỉ tồn tại trong
`src/config/nav.config.js`, mỗi mục gồm: `key` (khóa i18n), `to` (đường dẫn), `order`, `visible`,
`external`. Header, Footer, MobileNav, sitemap đều đọc từ đây.

**N3. Danh sách công cụ** — mỗi công cụ một mục trong `src/config/tools.registry.js`, gồm: `id`,
`slug`, `titleKey`, `descKey`, `icon`, `category`, `status` (`live` | `soon`), `api` (endpoint khi
có backend), `mcp` (tên tool khi expose cho agent). Từ registry này sinh ra: route, thẻ trên trang
chủ, menu, trang công cụ, mục trong `sitemap.xml`, mục trong `llms.txt`, và mô tả trong
`openapi.json`. **Đây là lý do chính khiến thêm công cụ mới rẻ.**

**N4. Bản dịch** — mọi chuỗi hiển thị nằm trong `src/i18n/locales/{vi,en}.json`, cùng một bộ key
cho mọi ngôn ngữ. Không có chữ tiếng Việt (hoặc tiếng Anh) nào nằm trong `.vue`.

Ba nguồn phụ (không bắt buộc nhưng nên có ngay từ đầu): màu/khoảng cách trong
`src/styles/tokens.css`; hằng số định dạng (kích thước QR, giới hạn upload) trong
`src/features/qr/qr.constants.js`; cấu hình SEO mặc định trong `src/composables/useSeo.js`.

---

## 4. Cấu trúc đích

```
src/
  main.js                    chỉ khởi tạo: app, router, i18n, styles
  App.vue                    chỉ có <RouterView/> + provider toàn cục
  layouts/
    DefaultLayout.vue        Header + nội dung + Footer (dùng cho trang thường)
    ToolLayout.vue           Header + breadcrumb + tiêu đề công cụ + nội dung + Footer
    NarrowLayout.vue         cho trang pháp lý / văn bản dài (điều khoản, chính sách)
  components/
    layout/
      SiteHeader.vue
      SiteFooter.vue
      BrandLogo.vue
      NavDesktop.vue
      NavMobile.vue
      LangSwitch.vue
      BackToTop.vue
    sections/
      HeroSection.vue
      ToolCardGrid.vue      lưới công cụ, sinh từ tools.registry
      ArticleList.vue       danh sách bài viết mới, sinh từ content/articles
      ArticleCard.vue
      ContributeBand.vue    khối đóng góp cộng đồng (gửi công cụ, báo lỗi, góp ý)
      FaqSection.vue
      CtaBand.vue
    ui/
      BaseButton.vue
      BaseCard.vue
      BaseBadge.vue
      SectionHeading.vue
      StarRating.vue
      ProseBlock.vue
  features/
    qr/
      QrTool.vue             công cụ QR (tách từ QRCode.vue)
      QrForm.vue             form nhập liệu theo loại
      QrPreview.vue          khung xem trước + tải file
      qr.options.js          danh sách 14 loại input, 6 style, preset màu
      qr.constants.js        kích thước, định dạng file, giới hạn
  config/
    site.config.js
    nav.config.js
    tools.registry.js
  i18n/
    index.js
    locales/vi.json
    locales/en.json
  composables/
    useSeo.js                title/description/og/canonical/hreflang/JSON-LD
    useLocale.js             đọc/ghi locale, đồng bộ <html lang>
    useToolMeta.js           SEO tự sinh từ tools.registry
  router/
    index.js                 chỉ lắp route
    routes.js                route tĩnh + route sinh từ registry
  styles/
    main.css                 chỉ import
    tokens.css               màu, chữ, bo góc, khoảng cách (đã có trong repo)
  content/
    articles/                một file một bài viết (slug, title, date, tags, body)
    pages/                   nội dung dài: giới thiệu, điều khoản, chính sách
  views/
    HomeView.vue             Hero + ToolCardGrid + ArticleList + ContributeBand
    ToolView.vue             khung chung cho mọi công cụ (đọc slug từ route)
    ArticlesView.vue         danh sách bài viết
    ArticleView.vue          một bài viết
    (DocsView để sau — v1: mục "Tài liệu" là `soon` trong registry, dùng ToolView)
    LegalView.vue            điều khoản / chính sách
    NotFoundView.vue
public/
  robots.txt                 tự viết, thay bản Cloudflare quản lý
  sitemap.xml                sinh khi build
  llms.txt                   sinh khi build
  og/                        ảnh chia sẻ 1200x630
  images/                    icon, ảnh công cụ
```

Trách nhiệm từng tầng, viết gọn để sau này không nhầm:

- `layouts/` — quyết định **khung trang có gì**. Sửa Header/Footer ở đây là mọi trang đổi theo.
- `views/` — quyết định **trang này gồm những khối nào**, theo thứ tự nào. Không chứa HTML trình bày.
- `sections/` — khối nội dung tái dùng được giữa nhiều trang (hero, lưới tính năng, CTA, FAQ).
- `ui/` — hạt cơ bản: nút, thẻ, nhãn. Không biết gì về nghiệp vụ.
- `features/` — một công cụ và toàn bộ logic riêng của nó. Không import chéo giữa các feature.
- `config/` — dữ liệu cấu hình, không chứa JSX/template.
- `composables/` — logic tái dùng (SEO, locale). Không render.

Quy tắc phụ thuộc, một chiều: `views → layouts → sections → ui`, `views → features → ui`,
mọi tầng được đọc `config/` và `composables/`. Không có chiều ngược lại.

---

## 5. Chi tiết từng khối

### 5.1 `config/site.config.js`

Mục đích: mọi thứ mô tả "DLTeam là ai". Nội dung: `name`, `domain`, `baseUrl`, `defaultLocale`,
`locales[]`, `contact.email`, `contact.socials{}`, `foundedYear`, `ogImage`, `themeColor`.

Ai dùng: `useSeo`, Header/Footer, JSON-LD, sitemap, email template.
Khi sửa: đổi domain, đổi email, thêm ngôn ngữ → chỉ file này.
Lưu ý: `baseUrl` phải là URL tuyệt đối (https://dlteam.io.vn) để og:image và canonical luôn đúng.

### 5.2 `config/nav.config.js`

Mục đích: một chỗ khai báo điều hướng. Cấu trúc đề xuất: một mảng `main[]` và một mảng `footer[]`,
mỗi mục `{ key, to, order, visible, comingSoon }`. Mục công cụ **không** khai báo tay ở đây mà
được sinh từ registry (xem 5.3) để tránh trùng lặp.

Ai dùng: `SiteHeader`, `NavMobile`, `SiteFooter`, `BackToTop` (nhãn), script sinh sitemap.
Khi sửa: thêm/bớt mục menu, đổi thứ tự, ẩn tạm một mục (`visible:false`).
Lưu ý: `key` phải tồn tại trong cả hai file locale, nếu không sẽ hiện raw key trên giao diện.

### 5.3 `config/tools.registry.js`

Mục đích: danh mục công cụ của DLTeam, là hợp đồng chung giữa giao diện và máy.
Mỗi mục tối thiểu: `id`, `slug`, `titleKey`, `descKey`, `icon` (tên icon trong `ui/AppIcon.vue`,
không phải file ảnh), `category`, `status`, `inputs` (mô tả tham số cho agent), `outputs`.

Trạng thái: `live` (hiện trong menu, có route), `soon` (hiện thẻ "sắp có", route trỏ trang giới
thiệu ngắn), `hidden` (chỉ dùng nội bộ hoặc thử nghiệm).

Ai dùng: `router/routes.js`, `ToolCardGrid`, `useToolMeta`, `llms.txt`, `openapi.json`, MCP server.
Khi sửa: thêm công cụ mới — thêm một mục, chạy build, xong. Không sửa router, không sửa menu.
Lưu ý: `slug` là vĩnh viễn (URL đã công bố), đổi slug phải thêm redirect 301.

### 5.4 `layouts/DefaultLayout.vue`

Mục đích: khung trang chuẩn. Gồm: `SiteHeader` (sticky), `<slot/>`, `SiteFooter`, `BackToTop`.
Ai dùng: mọi view trừ trang công cụ và trang văn bản dài.
Khi sửa: thêm banner thông báo, đổi padding toàn site, đổi vị trí Footer → chỉ file này.
Ghi chú: hiện tại 4 view tự bọc Header/Footer; sau khi có layout, view chỉ còn nội dung riêng.
Việc này xoá được 8 dòng import + 8 thẻ template trùng lặp, và sửa luôn lỗi `QRCodeView` thiếu Footer.

### 5.5 `layouts/ToolLayout.vue`

Mục đích: khung riêng cho trang công cụ: breadcrumb (Trang chủ / Công cụ / tên), H1, mô tả ngắn,
khu vực công cụ, phần "công cụ liên quan" (lấy từ registry cùng `category`), phần hướng dẫn ngắn.
Lý do tách: mọi công cụ tương lai đều cần khung này; nếu không tách, mỗi công cụ lại tự dựng
breadcrumb và tiêu đề theo cách riêng.

### 5.6 `components/layout/*`

- `SiteHeader` — chỉ đọc `nav.config` + `site.config`, không chứa danh sách menu. Chứa `NavDesktop`,
  `NavMobile`, `LangSwitch`. Dùng `RouterLink` (không phải `<a href>`) để không full reload và
  không 404 khi hosting thiếu fallback.
- `SiteFooter` — đọc `nav.footer` + `site.config` (email, socials, năm). Đây là chỗ duy nhất khai
  báo cột footer.
- `BrandLogo` — thay `composables/logo_web.vue`. Logo lấy từ `site.config.logo` và phải là đường
  dẫn đã được bundler xử lý (`import` asset hoặc đặt trong `public/` và dùng `/images/logo.svg`).
- `LangSwitch` — thay đoạn nút `en/vi` trong Header. Vì mỗi ngôn ngữ có URL riêng (đã chốt), đây
  là **hai RouterLink** trỏ `/vi/<đường-dẫn-hiện-tại>` và `/en/<đường-dẫn-hiện-tại>` (dùng
  `<router-link>` chứ không phải nút gọi `setLanguage`). Bỏ hẳn `setLanguage` đảo nhánh hiện tại.
- `NavMobile` — menu mở/đóng bằng state Vue, không phụ thuộc `data-collapse-toggle` của Flowbite
  (đang là lý do menu mobile dễ hỏng khi build).
- `BackToTop` — nút hiện trong Footer hiện tại dùng `href="#hero"`, chỉ đúng ở trang chủ.

### 5.7 `components/sections/*`

- `HeroSection` — nhận `props` (tiêu đề, mô tả, CTA chính/phụ, ảnh). Hiện `Hero.vue` hardcode
  "DLTeam" chen giữa câu và 6 dòng tiêu đề; khi tách thành section có props thì trang chủ, trang
  công cụ, trang giới thiệu dùng lại được.
- `ToolCardGrid` — thay `Explore.vue` (4 khối `div` lặp). Dữ liệu lấy từ `tools.registry`, lọc
  `status !== 'hidden'`; thẻ `soon` hiện nhãn "sắp có" và trỏ trang giới thiệu ngắn. Khối
  "Thiết kế website" bị bỏ (đã chốt đổi định vị), không đưa vào registry.
- `ArticleList` + `ArticleCard` — bài viết mới nhất trên trang chủ, nguồn là `content/articles/`.
  Đây là phần thay thế vai trò "kéo traffic" của khối tính năng cũ.
- `ContributeBand` — khối đóng góp cộng đồng: gửi công cụ, báo lỗi, góp ý. Ba lối vào, mỗi lối
  một `mailto:` hoặc trang hướng dẫn; không cần backend.
- `FaqSection`, `CtaBand` — giữ trong kế hoạch, dùng khi trang chủ/trang công cụ cần.

Quan trọng: `StarRating` và mọi con số xã hội (số người dùng, điểm đánh giá) **phải nhận từ props
hoặc config**, không hardcode trong section. Con số không có thật thì bỏ hẳn, không để placeholder.

### 5.8 `features/qr/*`

Đây là phần tách lớn nhất và cũng là phần dễ hỏng nhất nếu làm ẩu.

- `QrTool.vue` — component điều phối: giữ state, gọi `QrForm` và `QrPreview`. Không chứa HTML của
  form hay preview.
- `QrForm.vue` — phần nhập liệu: chọn loại (14 loại), nhập nội dung, chọn Basic/Advanced.
- `QrPreview.vue` — phần xem trước + tải file (thay `CreateQR.vue`). Nhận đúng những gì cần:
  `value`, `options` (màu/kiểu/logo/kích thước), `format`. Bỏ 6 props rời rạc hiện tại.
- `qr.options.js` — dữ liệu thuần: 14 loại input (name, inputType, placeholder key, icon), 6 style
  (id, label key, dotsOptions), preset màu. Đây là chỗ duy nhất khai báo; `QrForm` chỉ `v-for`.
- `qr.constants.js` — kích thước mặc định, giới hạn, danh sách định dạng xuất.

Lưu ý khi tách: state hiện đang đặt tên lẫn Việt/Anh (`duoi_file`, `tap_onl`, `dots_noban`,
`refKey`) và bị nhân đôi giữa `QRCode.vue` và `CreateQR.vue`. Khi tách phải gom về một nguồn:
state thuộc `QrTool`, hai component con chỉ nhận props và phát sự kiện.
Ghi chú thêm: `value="dev.ttp"` trong `CreateQR.vue` là giá trị hardcode, phải bỏ.

### 5.9 `composables/useSeo.js` + `useToolMeta.js`

Mục đích: mỗi trang khai báo SEO bằng dữ liệu, không viết meta tay.

`useSeo({ title, description, path, image, locale })` chịu trách nhiệm:
title + description, `og:*`, `twitter:*`, `canonical` tuyệt đối, `hreflang` cho từng locale,
`<html lang>` đúng, JSON-LD (`WebSite` ở trang chủ, `SoftwareApplication`/`WebApplication` ở trang
công cụ, `BreadcrumbList` ở trang con, `FAQPage` nếu có FAQ).

`useToolMeta(slug)` lấy mục trong registry rồi gọi `useSeo` — nhờ vậy thêm công cụ là tự có SEO.

Vì sao phải làm: hiện mỗi view tự viết 7 thẻ meta cứng bằng tiếng Việt; `og:image` là đường dẫn
tương đối `/public/images/icon_instagram.webp` (sai chuẩn OG — nhiều nền tảng bỏ qua) và chính file
đó nặng **622 KB** dù chỉ là ảnh icon, lại là icon Instagram chứ không phải ảnh thương hiệu; không
có `hreflang` nên bản tiếng Anh không được Google nhìn thấy.

### 5.10 `i18n/*`

- Chuyển locale từ `public/language/` sang `src/i18n/locales/` (đọc qua module, có type/kiểm tra
  key khi build; `public/` là chỗ phục vụ tĩnh, không nên import).
- Chia key theo **không gian tên**: `nav.*`, `hero.*`, `feature.*`, `tool.qr.*`, `tool.download.*`,
  `footer.*`, `legal.*`, `common.*`, `meta.*`. Bỏ kiểu tên ghép dài như
  `qrcode_nc_des_logo_10` (không ai đoán được nội dung).
- Bổ sung key cho những chuỗi đang hardcode tiếng Việt: `Page404.vue` (3 chuỗi),
  `CreateQR.vue` (4 chuỗi), `QRCode.vue` (14 chuỗi, gồm tên 6 style QR), placeholder form.
- `useLocale.js`: **nguồn duy nhất** của locale. Đã chốt URL-based nên nó đọc locale từ đoạn đầu
  của đường dẫn (`/vi/...`, `/en/...`), ghi ngược vào `<html lang>` và i18n; không dùng
  localStorage để quyết định ngôn ngữ hiển thị (chỉ có thể dùng để nhớ lựa chọn cho lần vào sau
  tại `/`).
- Locale mặc định (đã chốt): `vi`. Vào `/` thì chuyển 302 sang `/vi`. `en` là bản dịch; khai báo
  trong `site.config.defaultLocale`. Mọi đường dẫn nội bộ luôn có tiền tố locale — không có URL
  nào không có locale, trừ tệp tĩnh (`/images/...`, `/sitemap.xml`).
- Bản dịch thiếu key không được rơi về tiếng Việt lặng lẽ: script kiểm tra key khi build phải chặn.

### 5.11 `router/routes.js`

Routes tĩnh: `/:locale/`, `/:locale/dieukhoan`, `/:locale/chinhsach`,
`/:locale/bai-viet` → `ArticlesView`, `/:locale/bai-viet/:slug` → `ArticleView`,
`/:pathMatch(.*)*` → `NotFoundView`. `:locale` giới hạn bằng regex `vi|en` để `/qr-code` không bị
hiểu nhầm là locale.

`/` chuyển hướng sang `/:locale` theo mặc định (`vi`). Đường dẫn công cụ sinh từ registry, ví dụ
slug `qr-code` → `/:locale/qr-code`, dùng `ToolView` chung. Kiểm tra `slug` không trùng với các
đoạn tĩnh (`dieukhoan`, `chinhsach`, `bai-viet`, `cong-cu`). **Không có route `/docs` ở v1** — tài liệu chỉ nằm trong repo `docs/`, không phục vụ trên web.

**Fallback — đã chốt làm bằng `.htaccess`** (shared hosting cPanel, Apache/LiteSpeed, có
mod_rewrite):

- Nếu tệp/thư mục tồn tại thì phục vụ tệp đó (asset, ảnh, sitemap).
- Ngược lại chuyển nội bộ về `/index.html` (rewrite `[L,QSA]`, **không** redirect 302 — redirect
  sẽ đổi URL trên thanh địa chỉ).
- Rule `www` → `dlteam.io.vn` bằng 301, đặt trước rule fallback.
- Kiểm tra: mở `/vi/qr-code` trực tiếp trả 200; `/vi/bai-viet/abc` trả 200; `/vi/khong-ton-tai` trả
  200 kèm trang 404 của app (hoặc 404 thật nếu sau này chuyển SSG); `/index.html` không bị lộ.
- Rule rewrite của SPA phải loại trừ `/assets/`, `/images/`, tệp tĩnh — nếu không một ảnh 404 sẽ
  trả về HTML, JS cố parse ảnh và lỗi.

**Lỗi hạ tầng phải sửa cùng lúc:** router đang dùng `createWebHistory`, hosting không có fallback
nên `/qr-code` trả 404 khi truy cập trực tiếp hoặc F5 — đây là lỗi nghiêm trọng nhất của site
hiện tại. Cách xử lý (đã chốt): thêm `.htaccess` fallback ở Đợt 2, giữ history mode, không dùng
hash mode (`/#/qr-code` xấu cho SEO và agent). Chuyển SSG vẫn để mở ở Đợt 6, không chặn Đợt 2–5;
khi đó mỗi route có file HTML thật thì fallback không còn cần nữa nhưng cũng không hại.

---

## 6. Bảng mapping: file cũ → xử lý

| File hiện tại | Hành động | Thay bằng |
|---|---|---|
| `src/App.vue` | Viết lại, rút gọn còn `<RouterView/>` | `App.vue` mới; dữ liệu chuyển sang `config/*` |
| `src/components/Header.vue` | Tách | `layout/SiteHeader.vue` + `NavDesktop` + `NavMobile` + `LangSwitch` |
| `src/components/Footer.vue` | Viết lại | `layout/SiteFooter.vue` (bỏ khối SVG chết) |
| `src/composables/logo_web.vue` | Đổi chỗ + sửa đường dẫn | `layout/BrandLogo.vue` |
| `src/components/Hero.vue` | Tách thành section có props | `sections/HeroSection.vue` |
| `src/components/Explore.vue` | Xoá, thay bằng lưới sinh từ registry | `sections/ToolCardGrid.vue` |
| `src/components/QRCode.vue` | Tách 4 phần | `features/qr/QrTool.vue` + `QrForm.vue` + `QrPreview.vue` + `qr.options.js` |
| `src/components/CreateQR.vue` | Gộp vào `QrPreview.vue` rồi xoá | — |
| `src/composables/Page404.vue` | Đổi chỗ, i18n hoá | `views/NotFoundView.vue` |
| `src/views/HomeView.vue` | Viết lại theo khung mới (công cụ + bài viết + đóng góp) | `views/HomeView.vue` + 3 section mới |
| `src/views/QRCodeView.vue` | Xoá, thay bằng route sinh từ registry | `views/ToolView.vue` |
| `src/views/DownloadView.vue`, `TailieuView.vue` | Xoá | registry mục `status: 'soon'` |
| `src/views/AboutView.vue`, `TestView.vue` | Xoá | — |
| `src/components/Gioi_thieu.vue`, `HelloWorld.vue`, `icons/*` | Xoá | — |
| `src/components/Description.vue`, `Contact.vue` | Giữ lại dưới dạng nháp ngoài repo, viết lại khi dùng | `sections/CtaBand.vue`, form liên hệ thật |
| `public/language/{vi,en}.json` | Di chuyển + đặt lại tên key | `src/i18n/locales/*` |
| `tailwind.config.js` | Xoá | cấu hình trong `src/styles/main.css` (Tailwind 4) |
| `src/assets/variants.css` | Xoá (không dùng) | — |
| `e2e/vue.spec.js`, `__tests__/HelloWorld.spec.js` | Thay | test cho: menu render đúng, i18n đủ key, route công cụ trả 200 |
| `index.html` | Viết lại | bỏ script `node_modules`, gỡ `flowbite`/`preline` khỏi `main.js` + `package.json`; sửa `lang`, title, favicon, thêm meta mặc định |

---

## 7. Những thứ phải thêm (không có trong code hiện tại)

Nhóm A — bắt buộc để site chạy đúng:

1. **Fallback route ở hosting** (hoặc SSG) — không có thì link công cụ luôn 404.
2. **`public/robots.txt` tự viết** — bản hiện tại do Cloudflare quản lý và đang chặn `GPTBot`,
   `ClaudeBot`, `anthropic-ai`, `Google-Extended`, `CCBot`… tức chặn đúng thứ mục tiêu "agent dùng
   được" cần. Cần tách rõ: cho phép đọc (search + retrieval), chặn riêng huấn luyện nếu muốn.
3. **`public/sitemap.xml`** — hiện 404. Sinh khi build từ route + registry.
4. **`public/llms.txt`** — mô tả site và danh sách công cụ cho LLM đọc; sinh từ registry.
5. **`public/og/*`** — ảnh chia sẻ 1200×630 (hiện `og:image` trỏ một icon Instagram 622 KB bằng
   đường dẫn tương đối — sai chuẩn, quá nặng, sai nội dung).
6. **Trang 404 thật** — hiện mọi URL sai đều trả trang 404 của nginx, không mang thương hiệu.
7. **`/dieukhoan`, `/chinhsach`** — menu footer đã trỏ tới nhưng chưa tồn tại. Trang QR còn viết
   "Learn more in our Terms" — cần trang thật để câu đó không trỏ vào hư không.
8. **`hreflang` + `<html lang>`** — điều kiện để bản tiếng Anh được index.

Nhóm B — mở đường cho agent (làm sau khi A xong):

9. **`/openapi.json`** — mô tả máy đọc của từng công cụ, sinh từ `tools.registry` (`inputs`,
   `outputs`). Không cần backend ngay: công cụ QR chạy client-side thì OpenAPI mô tả "cách dùng
   qua UI/URL", khi có backend thì thêm endpoint.
10. **`/mcp` (MCP server)** — expose mỗi công cụ thành một tool (`qr.generate`, `qr.styles`, …).
    Cần backend hoặc Cloudflare Worker; đây là lý do registry phải có `inputs/outputs` từ đầu.
11. **URL chia sẻ được cho kết quả** — ví dụ `/vi/qr-code?data=...&style=...`: người dùng gửi link,
    agent cũng gọi được mà không cần form. Rẻ, và biến mỗi công cụ thành một endpoint thật.
12. **`/.well-known/` (tùy chọn)** — nếu muốn agent tự phát hiện server.

Nhóm C — vận hành:

13. **Analytics nhẹ, không cookie** (Umami/Plausible self-host hoặc Cloudflare Web Analytics) —
    không có số liệu thì không biết thay đổi nào hiệu quả. Cần trước khi làm nội dung.
14. **Search Console + Bing Webmaster** — gửi sitemap, theo dõi index.
15. **Kiểm tra i18n khi build** — script so key giữa các locale, fail build nếu thiếu.

---

## 8. Đổi một chỗ, cập nhật mọi chỗ

Bảng này là cách kiểm tra xem cấu trúc mới có thật sự dùng được không. Nếu một dòng cần sửa nhiều
hơn số file ghi ở cột 3, cấu trúc chưa đạt.

| Muốn đổi gì | Sửa ở đâu | Số file |
|---|---|---|
| Tên thương hiệu, domain, email, mạng xã hội | `config/site.config.js` | 1 |
| Thêm/bớt/đổi thứ tự mục menu | `config/nav.config.js` | 1 |
| Thêm công cụ mới | `config/tools.registry.js` + locale | 1 (+2 locale) |
| Đổi màu chủ đạo, bo góc, font | `styles/tokens.css` | 1 |
| Đổi chữ trên hero | locale `hero.*` | 2 locale |
| Đổi thứ tự khối trên trang chủ | `views/HomeView.vue` | 1 |
| Đổi cấu trúc Header/Footer | `components/layout/*` | 1 |
| Thêm ngôn ngữ thứ ba | `site.config.locales` + thêm `locales/xx.json` | 2 |
| Đổi cách chọn ngôn ngữ (localStorage → URL) | `composables/useLocale.js` + `LangSwitch` | 2 |
| Đổi ảnh/tiêu đề chia sẻ mạng xã hội | `site.config.ogImage` + `og/` | 1 |
| Đổi logic SEO toàn site | `composables/useSeo.js` | 1 |
| Đổi định dạng/kích thước QR cho phép | `features/qr/qr.constants.js` | 1 |
| Thêm một style QR mới | `features/qr/qr.options.js` + locale | 1 (+2 locale) |

---

## 9. Quy ước viết code cho các lần sau

**Đặt tên.** Thư mục và file tiếng Anh, `PascalCase` cho component, `camelCase` cho JS. Không dùng
tên Việt không dấu kiểu `Gioi_thieu.vue`, `Page404.vue` trong `composables/`, `logo_web.vue`.
Tên biến ngắn, thông dụng: `value`, `options`, `formats` — không dùng `duoi_file`, `tap_onl`.

**Chú thích.** Tiếng Việt, ngắn, nói **vì sao** chứ không nói lại code. Đầu mỗi file config một
dòng mô tả file đó phục vụ gì, để lần sau mở ra là hiểu.

**Đường dẫn.** Mọi đường dẫn nội bộ có tiền tố locale (`/vi/`, `/en/`). Không viết thẳng chuỗi
`/qr-code` ở bất kỳ component nào — dùng helper `localePath('<slug>')` trong `useLocale.js` hoặc
RouterLink theo tên route. `useSeo` sinh `canonical`/`hreflang` từ cùng helper đó, nên menu, link
trong bài, hreflang không bao giờ lệch nhau.

**Không hardcode chuỗi hiển thị.** Mọi chữ đi qua `t('key')`. Ngoại lệ: nội dung văn bản dài
(bài viết, điều khoản) đặt trong file nội dung riêng.

**Không import chéo giữa `features/`.** Nếu hai feature cần chung thứ gì, đưa lên `ui/` hoặc `lib/`.

**Thêm công cụ mới — quy trình 4 bước:**
1. Thêm mục vào `tools.registry.js` (`id`, `slug`, `titleKey`, `descKey`, `category`, `status`).
2. Thêm key vào cả hai locale.
3. Tạo `features/<tên>/` với component chính, khai báo `component` trong mục registry nếu giao diện
   khác khung chuẩn.
4. Build — route, thẻ trang chủ, sitemap, llms.txt tự sinh. Kiểm tra `sitemap.xml` có URL mới.

**Thêm ngôn ngữ:** thêm mã vào `site.config.locales`, tạo `locales/xx.json` đủ key (script kiểm tra
sẽ chặn build nếu thiếu), kiểm tra `LangSwitch` hiển thị đúng.

**Thứ tự import trong file:** Vue core → thư viện ngoài → `@/config` → `@/composables` →
`@/components` → style. Không để import trùng (lỗi đang có ở `Header.vue`).

---

## 10. Thứ tự thực hiện

Không làm hết một lần. Mỗi đợt phải xong và kiểm tra được trước khi sang đợt sau.
Chi tiết từng bước (S0–S10, kèm gate, ngưỡng và bước phản biện chéo cuối) nằm trong
`docs/DAC-TA-THI-CONG.md`.

**Đợt 0 — dọn nền (nửa buổi).**
Xoá code chết và rác: `HelloWorld.vue`, `icons/*`, `Gioi_thieu.vue`, `Description.vue` (lưu nháp),
`Contact.vue` (lưu nháp), `AboutView.vue`, `TestView.vue`, `variants.css`, `tailwind.config.js`,
khối SVG comment trong `Footer.vue`. Gỡ `flowbite` và `preline` khỏi `package.json`, `main.js`,
`index.html`; thay `data-collapse-toggle` bằng state Vue trong menu mobile. Sửa `index.html`:
`lang="vi"`, title, favicon.
Nghiệm thu: `npm run build` chạy sạch; không còn request 404 nào trong network tab; menu mobile mở
đóng được mà không cần JS ngoài.

**Đợt 1 — bốn nguồn sự thật.**
Tạo `site.config.js` (defaultLocale `vi`), `nav.config.js`, `tools.registry.js`, `i18n/`. Chuyển
locale sang `src/i18n/locales/` (đặt lại tên key theo không gian tên), thêm script kiểm tra key
khi build. Chưa đổi giao diện, chưa đổi URL.
Nghiệm thu: sửa `nav.config.js` một dòng, menu Header và Footer đổi cùng lúc; không còn mảng
`link_ref` nào trong component; build fail nếu một key thiếu ở một locale.

**Đợt 2 — layout + URL theo ngôn ngữ + fallback.**
Tạo `DefaultLayout`, `ToolLayout`; tách Header/Footer/BrandLogo/NavMobile/LangSwitch; view chỉ còn
nội dung. Đổi route sang `/:locale/...`, bật redirect `/` → `/vi`, `LangSwitch` thành RouterLink,
bỏ `setLanguage`. Thêm `.htaccess` (fallback rewrite + 301 www→apex + cho phép bot đọc).
Nghiệm thu: mở trực tiếp `/vi/qr-code` và `/en/qr-code` đều 200; F5 không mất trang; `/` → `/vi`;
bấm đổi ngôn ngữ đổi cả URL lẫn nội dung; `<html lang>` đúng; `https://www.dlteam.io.vn/...` →
301 về apex.

**Đợt 3 — tách công cụ QR + i18n hoá.**
Tách `QRCode.vue` thành `QrTool/QrForm/QrPreview` + `qr.options.js`. Đưa toàn bộ chuỗi hardcode
vào locale. Thêm `useSeo`/`useToolMeta`, route công cụ sinh từ registry theo `/:locale/<slug>`.
Nghiệm thu: tạo QR, đổi style/màu/logo/kích thước, tải PNG/SVG chạy như cũ; không còn chữ Việt
sót lại ở bản `en`; `<title>`, `canonical`, `hreflang` đúng theo trang.

**Đợt 4 — trang chủ mới + nội dung.**
Thay `Hero` cũ bằng `HeroSection` + `ToolCardGrid` (từ registry, bỏ khối "Thiết kế website", bỏ
rating/số người dùng giả, bỏ logo Google/Forbes) + `ArticleList` + `ContributeBand`. Thêm
`content/articles/` (một bài mẫu để chạy), `ArticlesView`, `ArticleView`. Đưa ảnh hero từ
Cloudinary về `public/images/`.
Nghiệm thu: trang chủ lấy công cụ từ registry (thêm một mục registry là có thẻ mới); một bài viết
mở được ở cả `/vi/bai-viet/<slug>` và `/en/bai-viet/<slug>`; không còn số liệu không kiểm chứng
được trên trang.

**Đợt 5 — lớp máy đọc.**
`robots.txt` tự viết (thay bản Cloudflare quản lý), `sitemap.xml`, `llms.txt`, `og/`, JSON-LD,
trang 404 thật, `/dieukhoan`, `/chinhsach`, URL chia sẻ cho kết quả QR (`/vi/qr-code?data=...`).
Nghiệm thu: Search Console nhận sitemap; dán link lên Facebook có ảnh xem trước; một agent đọc
`llms.txt` biết được site có công cụ gì; `curl -A GPTBot` / `ClaudeBot` nhận 200 chứ không bị chặn.

**Đợt 6 — nền tảng (để mở, không chặn).**
Nếu chọn SSG (khuyến nghị Astro): chuyển từng trang, giữ `features/qr` như Vue island hoặc viết
lại phần preview bằng vanilla. Chuyển xong thì `sitemap.xml`, `hreflang`, meta là HTML tĩnh; kiểm
tra lại toàn bộ Đợt 5 sau khi chuyển.

---

## 11. Kỷ luật

- Không thêm thư viện UI thứ tư. Đã chốt: chỉ dùng Tailwind + daisyUI, bỏ hẳn Flowbite + Preline
  (chúng cần JS riêng, đang gây lỗi menu mobile và request 404 tốn 1.1s).
- Không đưa số liệu không có thật lên trang (điểm đánh giá, số người dùng, logo báo chí). Với site
  định vị khoa học công nghệ, đây là lỗi mất uy tín nặng nhất và người dùng kỹ thuật phát hiện ngay.
- Không trỏ menu tới trang chưa tồn tại. Chưa có nội dung thì để `status: 'soon'` và có trang giới
  thiệu ngắn, đừng để 404.
- Không `provide`/`inject` dữ liệu cấu hình. Dùng `import` từ `config/` — dễ đọc, dễ test, không
  phụ thuộc cây component.
- Không sửa trực tiếp trong `dist/` và không deploy cả thư mục project. Dấu hiệu deploy thủ công:
  HTML production còn thẻ script trỏ `node_modules/preline/dist/preline.js` (404), và cả
  `/public/images/...` lẫn `/images/...` đều truy cập được — tức thư mục `public/` bị đẩy lên thêm
  một lần. Deploy đúng là chỉ đẩy nội dung `dist/`.
- Ảnh hero đang lấy từ Cloudinary bên ngoài (`res.cloudinary.com/...`). Nếu Cloudinary đổi quyền
  hoặc xoá ảnh, trang chủ mất ảnh. Nên đưa ảnh về `public/images/`, nén WebP/AVIF.
- Mỗi lần đổi cấu trúc phải cập nhật chính tài liệu này — nếu tài liệu lệch code, lần sau sẽ không
  ai tin nó nữa.

---

## 12. Quyết định nền tảng đã chốt (15/12/2026)

| # | Câu hỏi | Chốt | Hệ quả trong kế hoạch |
|---|---|---|---|
| 1 | Hosting / fallback | Shared hosting (cPanel), xử lý bằng `.htaccess` | Giữ `createWebHistory`; thêm rule rewrite ở Đợt 2; không dùng hash mode |
| 2 | Ngôn ngữ mặc định | `vi`; `en` là bản dịch | `site.config.defaultLocale = 'vi'`; `/` → `/vi`; `fallbackLocale` không còn là `vi` khi locale là `en` |
| 3 | URL theo ngôn ngữ | Có: `/vi/...` và `/en/...` | `/:locale` trong mọi route; `LangSwitch` là RouterLink; `useLocale` đọc locale từ URL; `hreflang` + `canonical` sinh tự động |
| 4 | Thư viện UI | Bỏ Flowbite + Preline, chỉ giữ Tailwind + daisyUI | Gỡ khỏi `package.json`/`main.js`/`index.html` ở Đợt 0; `NavMobile` tự viết bằng state Vue |
| 5 | Định vị trang chủ | Đổi sang khoa học công nghệ: công cụ + bài viết + đóng góp cộng đồng | Bỏ khối "Thiết kế website" và rating giả; thêm `ToolCardGrid`, `ArticleList`, `ContributeBand`, `content/articles/`, `ArticlesView`, `ArticleView` ở Đợt 4 |

Còn để mở, chưa chặn Đợt 1–4 (cần chốt trước Đợt 5):

- **Backend cho MCP.** Công cụ QR chạy hoàn toàn client-side nên chưa cần backend; `llms.txt`,
  `openapi.json`, URL chia sẻ làm được ngay. Muốn `/mcp` hoạt động thật (agent gọi và nhận kết quả
  QR) thì cần một Worker/serverless function hoặc backend — quyết định ở Đợt 5.
- **Nội dung bài viết.** Khung bài viết xong ở Đợt 4, nhưng bài viết thì cần chủ nhân: tự viết,
  hay mình đề xuất chủ đề + viết nháp chờ duyệt.
- **Chuyển SSG (Astro).** Đã ghi là Đợt 6, không chặn gì. Quyết định sau khi Đợt 5 chạy ổn, dựa
  trên việc site có nhiều bài viết cần HTML tĩnh hay không.
