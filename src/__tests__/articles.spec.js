import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { routes } from '../router/routes.js'
import { i18n } from '../i18n/instance.js'
import { articles } from '../content/articles/index.js'
import ArticleList from '../components/sections/ArticleList.vue'

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

async function mountArticleList(locale, list) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(`/${locale}/`)
  await router.isReady()
  return mount(ArticleList, {
    props: { articles: list, limit: 3 },
    global: {
      plugins: [router, i18n],
    },
  })
}

describe('articles S7', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('mọi bài có đủ title, summary, body cả 2 locale và không rỗng', () => {
    expect(articles.length).toBeGreaterThan(0)
    for (const article of articles) {
      for (const field of ['title', 'summary', 'body']) {
        for (const locale of ['vi', 'en']) {
          expect(
            nonEmptyString(article[field] && article[field][locale]),
            `${article.slug}.${field}.${locale}`,
          ).toBe(true)
        }
      }
    }
  })

  it('slug là duy nhất và đúng định dạng', () => {
    const slugs = articles.map((article) => article.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) {
      expect(slug).toMatch(SLUG_RE)
    }
  })

  it('date đúng dạng YYYY-MM-DD và parse được', () => {
    for (const article of articles) {
      expect(article.date).toMatch(DATE_RE)
      const parsed = new Date(`${article.date}T00:00:00`)
      expect(Number.isNaN(parsed.getTime())).toBe(false)
      expect(parsed.toISOString().slice(0, 10)).toBe(article.date)
    }
  })

  it('ArticleList với 1 bài render 1 thẻ với tiêu đề đúng locale', async () => {
    const sample = articles[0]
    const wrapperVi = await mountArticleList('vi', [sample])
    expect(wrapperVi.findAll('h3')).toHaveLength(1)
    expect(wrapperVi.text()).toContain(sample.title.vi)
    expect(wrapperVi.text()).not.toContain(sample.title.en)

    i18n.global.locale.value = 'vi'
    const wrapperEn = await mountArticleList('en', [sample])
    expect(wrapperEn.findAll('h3')).toHaveLength(1)
    expect(wrapperEn.text()).toContain(sample.title.en)
  })
})
