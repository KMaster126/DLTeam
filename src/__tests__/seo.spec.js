import { describe, it, expect, beforeEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { computed, defineComponent, h } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createHead } from '@vueuse/head'
import { routes } from '../router/routes.js'
import { i18n } from '../i18n/instance.js'
import { tools } from '../config/tools.registry.js'
import { articles } from '../content/articles/index.js'
import viMessages from '../i18n/locales/vi.json'
import enMessages from '../i18n/locales/en.json'
import { absoluteUrl, useSeo } from '../composables/useSeo.js'
import { buildLlmsTxt, buildSitemap } from '../../scripts/lib/static.mjs'

const BASE_URL = 'https://dlteam.io.vn'

function lookup(messages, key) {
  return String(key)
    .split('.')
    .reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), messages)
}

function toolbarEntries() {
  return tools.map((tool) => ({
    slug: tool.slug,
    status: tool.status,
    order: tool.order,
    inputs: tool.inputs || [],
    title: {
      vi: lookup(viMessages, tool.titleKey),
      en: lookup(enMessages, tool.titleKey),
    },
    desc: {
      vi: lookup(viMessages, tool.descKey),
      en: lookup(enMessages, tool.descKey),
    },
  }))
}

function sitemapPages() {
  return [
    { path: '/' },
    ...tools.map((tool) => ({ path: `/${tool.slug}` })),
    { path: '/dieukhoan' },
    { path: '/chinhsach' },
    { path: '/bai-viet' },
    ...articles.map((article) => ({ path: `/bai-viet/${article.slug}`, lastmod: article.date })),
  ]
}

describe('seo S8', () => {
  beforeEach(() => {
    document.head.innerHTML = ''
    document.title = ''
  })

  it('buildSitemap: có /vi/, /en/, /vi/qr-code, xhtml:link cho cặp vi/en và ≥ 12 URL', () => {
    const xml = buildSitemap(sitemapPages(), BASE_URL, { lastmod: '2026-12-16' })

    expect(xml).toContain('<loc>https://dlteam.io.vn/vi/</loc>')
    expect(xml).toContain('<loc>https://dlteam.io.vn/en/</loc>')
    expect(xml).toContain('<loc>https://dlteam.io.vn/vi/qr-code</loc>')
    expect(xml).toContain('<loc>https://dlteam.io.vn/en/qr-code</loc>')

    const urlCount = (xml.match(/<url>/g) || []).length
    expect(urlCount).toBeGreaterThanOrEqual(12)

    const alternateLinks = xml.match(/xhtml:link/g) || []
    expect(alternateLinks.length).toBeGreaterThanOrEqual(12)
    // Mỗi <url> có đủ vi, en và x-default.
    expect(xml).toContain(
      '<xhtml:link rel="alternate" hreflang="vi" href="https://dlteam.io.vn/vi/qr-code"/>',
    )
    expect(xml).toContain(
      '<xhtml:link rel="alternate" hreflang="en" href="https://dlteam.io.vn/en/qr-code"/>',
    )
    expect(xml).toContain(
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://dlteam.io.vn/vi/qr-code"/>',
    )
  })

  it('buildLlmsTxt: có # DLTeam, qr-code và mô tả tham số data', () => {
    const text = buildLlmsTxt({
      site: {
        name: 'DLTeam',
        baseUrl: BASE_URL,
        description: lookup(viMessages, 'footer.describe'),
      },
      tools: toolbarEntries(),
      articles,
      locale: 'vi',
    })

    expect(text).toContain('# DLTeam')
    expect(text).toContain('## Tools')
    expect(text).toContain('## Articles')
    expect(text).toContain('## Notes')
    expect(text).toContain('qr-code')
    expect(text).toContain('https://dlteam.io.vn/vi/qr-code')
    expect(text).toContain('data (string, bắt buộc)')
    // Bài viết có mặt với URL tuyệt đối.
    for (const article of articles) {
      expect(text).toContain(`https://dlteam.io.vn/vi/bai-viet/${article.slug}`)
    }
  })

  it('robots.txt: có Sitemap và không Disallow: / cho GPTBot/ClaudeBot', () => {
    const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8')

    expect(robots).toContain('Sitemap: https://dlteam.io.vn/sitemap.xml')
    expect(robots).toContain('Allow: /')
    expect(robots).toContain('Disallow: /api/')

    // Tách khối theo User-agent để kiểm từng bot, tránh bắt nhầm khối khác.
    const blocks = robots.split(/\n(?=User-agent:)/i)
    const findBlock = (bot) => blocks.find((block) => new RegExp(`^User-agent:\\s*${bot}\\s*$`, 'im').test(block))
    for (const bot of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'PerplexityBot']) {
      const block = findBlock(bot)
      expect(block, `thiếu khối ${bot}`).toBeTruthy()
      expect(block, `${bot} không được bị chặn toàn bộ`).not.toMatch(/^Disallow:\s*\/\s*$/im)
      expect(block).toMatch(/^Allow:\s*\/\s*$/im)
    }
  })

  it('useSeo: đặt title, canonical tuyệt đối, 2 hreflang và og:image tuyệt đối', async () => {
    const SeoProbe = defineComponent({
      setup() {
        useSeo({
          title: computed(() => 'Tiêu đề kiểm thử'),
          description: computed(() => 'Mô tả kiểm thử'),
          path: '/qr-code',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            url: absoluteUrl('vi', '/qr-code'),
          },
        })
        return () => h('div')
      },
    })

    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/vi/qr-code')
    await router.isReady()

    const wrapper = mount(SeoProbe, {
      global: {
        plugins: [router, i18n, createHead()],
      },
    })
    await flushPromises()
    // @unhead/dom ghi vào document.head bất đồng bộ (sau một vòng rAF/timeout).
    await vi.waitFor(() => {
      expect(document.head.querySelector('link[rel="canonical"]')).toBeTruthy()
    })
    expect(document.title).toBe('Tiêu đề kiểm thử')

    const canonical = document.head.querySelector('link[rel="canonical"]')
    expect(canonical, 'thiếu link canonical').toBeTruthy()
    expect(canonical.getAttribute('href')).toBe('https://dlteam.io.vn/vi/qr-code')

    const alternates = [...document.head.querySelectorAll('link[rel="alternate"][hreflang]')]
    expect(alternates.length).toBe(3)
    const byHreflang = Object.fromEntries(
      alternates.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]),
    )
    expect(byHreflang.vi).toBe('https://dlteam.io.vn/vi/qr-code')
    expect(byHreflang.en).toBe('https://dlteam.io.vn/en/qr-code')
    expect(byHreflang['x-default']).toBe('https://dlteam.io.vn/vi/qr-code')

    const ogImage = document.head.querySelector('meta[property="og:image"]')
    expect(ogImage, 'thiếu og:image').toBeTruthy()
    expect(ogImage.getAttribute('content')).toBe('https://dlteam.io.vn/og/default.png')

    const ogUrl = document.head.querySelector('meta[property="og:url"]')
    expect(ogUrl.getAttribute('content')).toBe('https://dlteam.io.vn/vi/qr-code')

    const ld = document.head.querySelector('script[type="application/ld+json"]')
    expect(ld, 'thiếu JSON-LD').toBeTruthy()
    expect(ld.textContent).toContain('"@type":"WebApplication"')
    expect(ld.textContent).toContain('https://dlteam.io.vn/vi/qr-code')

    wrapper.unmount()
  })

  it('useSeo noindex: bỏ canonical/hreflang và đặt meta robots noindex', async () => {
    const SeoProbe = defineComponent({
      setup() {
        useSeo({
          title: 'Không tìm thấy trang',
          description: '404',
          path: '/khong-ton-tai',
          noindex: true,
        })
        return () => h('div')
      },
    })

    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/vi/khong-ton-tai')
    await router.isReady()

    const wrapper = mount(SeoProbe, {
      global: {
        plugins: [router, i18n, createHead()],
      },
    })
    await flushPromises()
    await vi.waitFor(() => {
      expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
    })
    expect(document.head.querySelector('link[rel="canonical"]')).toBeFalsy()
    expect(document.head.querySelectorAll('link[rel="alternate"][hreflang]').length).toBe(0)
    wrapper.unmount()
  })
})
