// Hàm thuần sinh sitemap.xml và llms.txt (S8) — không đọc file, không phụ thuộc Vite.
// Dùng chung cho scripts/gen-static.mjs và src/__tests__/seo.spec.js.

const DEFAULT_LOCALES = ['vi', 'en']

function trimBase(baseUrl) {
  return String(baseUrl || '').replace(/\/+$/, '')
}

// '/vi/' cho trang chủ, '/vi/qr-code' cho các đường dẫn khác.
export function localizedUrl(baseUrl, locale, path = '/') {
  const clean = String(path == null ? '/' : path).replace(/^\/+/, '')
  return `${trimBase(baseUrl)}/${locale}/${clean}`
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function pick(value, locale) {
  if (value == null) return ''
  if (typeof value === 'string') return value
  return value[locale] || value.vi || Object.values(value)[0] || ''
}

// entries: [{ path, changefreq?, priority?, lastmod? }] (hoặc mảng string đường dẫn).
// Mỗi entry sinh 1 <url> cho mỗi locale, kèm xhtml:link alternate cho cả cặp locale + x-default.
export function buildSitemap(entries = [], baseUrl, options = {}) {
  const locales = options.locales && options.locales.length ? options.locales : DEFAULT_LOCALES
  const buildDate = options.lastmod || new Date().toISOString().slice(0, 10)
  const defaultLocale = locales[0]

  const urls = []
  for (const entry of entries) {
    const item = typeof entry === 'string' ? { path: entry } : entry || {}
    const path = item.path || '/'
    const changefreq = item.changefreq || 'weekly'
    const priority = item.priority || '0.5'
    const lastmod = item.lastmod || buildDate

    const alternates = locales.map(
      (locale) =>
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(locale)}" href="${escapeXml(localizedUrl(baseUrl, locale, path))}"/>`,
    )
    // x-default trỏ về locale mặc định (vi).
    alternates.push(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(localizedUrl(baseUrl, defaultLocale, path))}"/>`,
    )

    for (const locale of locales) {
      urls.push(
        [
          '  <url>',
          `    <loc>${escapeXml(localizedUrl(baseUrl, locale, path))}</loc>`,
          `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
          `    <changefreq>${escapeXml(changefreq)}</changefreq>`,
          `    <priority>${escapeXml(priority)}</priority>`,
          ...alternates,
          '  </url>',
        ].join('\n'),
      )
    }
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

// entries: { site: { name, baseUrl, description }, tools: [...], articles: [...], locale?, locales? }
// tools: [{ slug, status, inputs?, title, desc }], articles: [{ slug, title, summary, date }].
export function buildLlmsTxt(entries = {}) {
  const {
    site = {},
    tools = [],
    articles = [],
    locale = 'vi',
    locales = DEFAULT_LOCALES,
  } = entries
  const baseUrl = trimBase(site.baseUrl)
  const name = site.name || 'DLTeam'

  const lines = []
  lines.push(`# ${name}`, '')
  lines.push(
    site.description ||
      'Nền tảng chia sẻ công cụ miễn phí và kiến thức khoa học công nghệ — mở cho cả người dùng và agent.',
    '',
  )

  lines.push('## Tools', '')
  const visibleTools = tools
    .filter((tool) => tool && tool.status !== 'hidden')
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  for (const tool of visibleTools) {
    const title = pick(tool.title, locale)
    const desc = pick(tool.desc, locale)
    const url = localizedUrl(baseUrl, locale, `/${tool.slug}`)
    lines.push(`### ${title}`, '')
    lines.push(`- URL: ${url}`)
    if (tool.status === 'soon') lines.push('- Trạng thái: đang phát triển')
    if (desc) lines.push(`- Mô tả: ${desc}`)
    if (Array.isArray(tool.inputs) && tool.inputs.length > 0) {
      lines.push('- Tham số:')
      for (const input of tool.inputs) lines.push(`  - ${input}`)
    }
    lines.push('')
  }

  lines.push('## Articles', '')
  for (const article of articles) {
    const title = pick(article.title, locale)
    const summary = pick(article.summary, locale)
    const url = localizedUrl(baseUrl, locale, `/bai-viet/${article.slug}`)
    lines.push(`- [${title}](${url})` + (summary ? `: ${summary}` : ''))
  }
  lines.push('')

  lines.push('## Notes', '')
  lines.push('- Nội dung chỉ đọc, không yêu cầu đăng nhập (read-only, no login required).')
  lines.push(`- Trang pháp lý: ${localizedUrl(baseUrl, locale, '/dieukhoan')} và ${localizedUrl(baseUrl, locale, '/chinhsach')}.`)
  for (const other of locales.filter((item) => item !== locale)) {
    lines.push(`- Bản ${other}: ${localizedUrl(baseUrl, other, '/')}`)
  }
  lines.push('')

  return lines.join('\n')
}
