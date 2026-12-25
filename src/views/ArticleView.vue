<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import siteConfig from '@/config/site.config.js'
import { useLocale } from '@/composables/useLocale.js'
import { absoluteImage, absoluteUrl, breadcrumbList, useSeo } from '@/composables/useSeo.js'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { articles } from '@/content/articles/index.js'

const props = defineProps({
  slug: {
    type: String,
    required: true,
  },
})

const { t } = useI18n()
const { locale } = useLocale()

const article = computed(() => articles.find((item) => item.slug === props.slug))

const formattedDate = computed(() => {
  if (!article.value) return ''
  const localeTag = locale.value === 'en' ? 'en-US' : 'vi-VN'
  return new Intl.DateTimeFormat(localeTag, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${article.value.date}T00:00:00`))
})

const paragraphs = computed(() => {
  if (!article.value) return []
  return article.value.body[locale.value]
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
})

useSeo({
  title: computed(() => (article.value ? article.value.title[locale.value] : t('meta.notFound.title'))),
  description: computed(() =>
    article.value ? article.value.summary[locale.value] : t('meta.notFound.desc'),
  ),
  path: computed(() => (article.value ? `/bai-viet/${article.value.slug}` : '/')),
  type: 'article',
  jsonLd: computed(() => {
    if (!article.value) return null
    const url = absoluteUrl(locale.value, `/bai-viet/${article.value.slug}`)
    const homeUrl = absoluteUrl(locale.value, '/')
    const indexUrl = absoluteUrl(locale.value, '/bai-viet')
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.value.title[locale.value],
        description: article.value.summary[locale.value],
        datePublished: article.value.date,
        dateModified: article.value.date,
        inLanguage: locale.value,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.baseUrl },
        publisher: {
          '@type': 'Organization',
          name: siteConfig.name,
          logo: { '@type': 'ImageObject', url: absoluteImage(siteConfig.logo) },
        },
      },
      breadcrumbList([
        { name: t('nav.home'), url: homeUrl },
        { name: t('meta.articles.title'), url: indexUrl },
        { name: article.value.title[locale.value], url },
      ]),
    ]
  }),
})
</script>

<template>
  <NotFoundView v-if="!article" />
  <DefaultLayout v-else>
    <article class="mx-auto max-w-3xl px-6 py-12 sm:py-16">
      <h1 class="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        {{ article.title[locale] }}
      </h1>
      <p class="mt-3 text-sm text-gray-500">{{ formattedDate }}</p>
      <p v-for="(paragraph, index) in paragraphs" :key="index" class="mt-4 text-gray-700">
        {{ paragraph }}
      </p>
    </article>
  </DefaultLayout>
</template>
