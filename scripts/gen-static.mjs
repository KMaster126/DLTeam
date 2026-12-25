// Sinh dist/sitemap.xml và dist/llms.txt sau khi vite build (S8).
// Đọc dist/ (phải tồn tại) + registry + nội dung bài viết; thiếu dist/ hoặc registry rỗng -> exit 1.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import siteConfig from '../src/config/site.config.js'
import { tools } from '../src/config/tools.registry.js'
import { articles } from '../src/content/articles/index.js'
import { buildLlmsTxt, buildSitemap, localizedUrl } from './lib/static.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = resolve(root, 'dist')
const distIndex = resolve(distDir, 'index.html')

if (!existsSync(distDir) || !existsSync(distIndex)) {
  console.error('gen-static: thiếu dist/ hoặc dist/index.html — chạy vite build trước.')
  process.exit(1)
}

if (!Array.isArray(tools) || tools.length === 0) {
  console.error('gen-static: tools.registry rỗng — không sinh sitemap/llms.txt.')
  process.exit(1)
}

function readMessages(file) {
  return JSON.parse(readFileSync(resolve(root, 'src/i18n/locales', file), 'utf8'))
}

function lookup(messages, key) {
  return String(key)
    .split('.')
    .reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), messages)
}

const messages = {
  vi: readMessages('vi.json'),
  en: readMessages('en.json'),
}

const toolEntries = tools
  .filter((tool) => tool.status !== 'hidden')
  .slice()
  .sort((a, b) => a.order - b.order)
  .map((tool) => ({
    slug: tool.slug,
    status: tool.status,
    order: tool.order,
    inputs: tool.inputs || [],
    title: {
      vi: lookup(messages.vi, tool.titleKey),
      en: lookup(messages.en, tool.titleKey),
    },
    desc: {
      vi: lookup(messages.vi, tool.descKey),
      en: lookup(messages.en, tool.descKey),
    },
  }))

const buildDate = new Date().toISOString().slice(0, 10)

const pages = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  ...toolEntries.map((tool) => ({
    path: `/${tool.slug}`,
    changefreq: 'weekly',
    priority: tool.status === 'live' ? '0.8' : '0.5',
  })),
  { path: '/dieukhoan', changefreq: 'yearly', priority: '0.3' },
  { path: '/chinhsach', changefreq: 'yearly', priority: '0.3' },
  { path: '/bai-viet', changefreq: 'weekly', priority: '0.7' },
  ...articles.map((article) => ({
    path: `/bai-viet/${article.slug}`,
    changefreq: 'monthly',
    priority: '0.6',
    lastmod: article.date,
  })),
]

const sitemap = buildSitemap(pages, siteConfig.baseUrl, {
  locales: siteConfig.locales,
  lastmod: buildDate,
})

const llms = buildLlmsTxt({
  site: {
    name: siteConfig.name,
    baseUrl: siteConfig.baseUrl,
    description: lookup(messages.vi, 'footer.describe'),
  },
  tools: toolEntries,
  articles,
  locale: siteConfig.defaultLocale,
  locales: siteConfig.locales,
})

writeFileSync(resolve(distDir, 'sitemap.xml'), sitemap)
writeFileSync(resolve(distDir, 'llms.txt'), llms)

const urlCount = (sitemap.match(/<url>/g) || []).length
console.log(`gen-static: ${urlCount} URL → dist/sitemap.xml`)
console.log(`gen-static: ví dụ ${localizedUrl(siteConfig.baseUrl, siteConfig.defaultLocale, '/qr-code')} → dist/llms.txt`)
