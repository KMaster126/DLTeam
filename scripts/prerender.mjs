// Render từng URL ra HTML tĩnh sau khi build (prerender) — để Google, Bing và agent
// đọc HTTP không chạy JS vẫn thấy nội dung đầy đủ.
// Chạy: node scripts/prerender.mjs (sau vite build + vite build --ssr).
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import siteConfig from '../src/config/site.config.js'
import { tools } from '../src/config/tools.registry.js'
import { articles } from '../src/content/articles/index.js'
import { render } from '../dist-ssr/entry-server.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = resolve(root, 'dist')
const templatePath = resolve(distDir, 'index.html')

if (!existsSync(distDir) || !existsSync(templatePath)) {
  console.error('prerender: thiếu dist/ hoặc dist/index.html — chạy vite build trước.')
  process.exit(1)
}

// Danh sách đường dẫn (không kèm locale) — cùng nguồn với gen-static.mjs.
const pages = [
  '/',
  ...tools.filter((tool) => tool.status !== 'hidden').map((tool) => `/${tool.slug}`),
  '/dieukhoan',
  '/chinhsach',
  '/bai-viet',
  ...articles.map((article) => `/bai-viet/${article.slug}`),
]

const template = readFileSync(templatePath, 'utf8')

// Thay cả khối marker trong template bằng head của trang (tránh trùng title/description).
function inject(tpl, html, head, lang) {
  return tpl
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(/<!--app-head-->[\s\S]*?<!--\/app-head-->/, () => head)
    .replace('<!--app-html-->', () => html)
}

let done = []
for (const locale of siteConfig.locales) {
  for (const page of pages) {
    const url = `/${locale}${page === '/' ? '/' : page}`
    const out = await render(url)
    let html = inject(template, out.html, out.head, out.lang)
    // Không để lộ marker/nội dung trùng: mỗi file tĩnh có title/canonical riêng của trang.
    const sub = page.replace(/^\/+/, '')
    const filePath = resolve(distDir, locale, sub, 'index.html')
    mkdirSync(dirname(filePath), { recursive: true })
    writeFileSync(filePath, html)
    done.push(url)
  }
}

// 404 tĩnh: Apache trả 404 thật với trang thương hiệu (ErrorDocument 404 /404.html).
const notFound = await render(`/${siteConfig.defaultLocale}/404`)
writeFileSync(resolve(distDir, '404.html'), inject(template, notFound.html, notFound.head, notFound.lang))

// Vỏ SPA rỗng cho URL lạ (chưa prerender): .htaccess fallback về /spa.html để Vue tự render,
// không hydrate nhầm vào nội dung của trang chủ.
const shell = template
  .replace('<!--app-head-->', '')
  .replace('<!--/app-head-->', '')
  .replace(/<!--app-html-->/, '')
writeFileSync(resolve(distDir, 'spa.html'), shell)

// Gốc "/" là HTML tĩnh của /vi/ để server trả ngay khi không có redirect (phòng hờ).
const home = await render(`/${siteConfig.defaultLocale}/`)
writeFileSync(templatePath, inject(template, home.html, home.head, home.lang))

console.log(`prerender: ${done.length} URL → dist/<locale>/.../index.html`)
console.log('prerender: 404.html + dist/index.html đã ghi')

// Dọn thư mục build SSR tạm.
rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })
