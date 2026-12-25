<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import siteConfig from '@/config/site.config.js'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import HeroSection from '@/components/sections/HeroSection.vue'
import ToolCardGrid from '@/components/sections/ToolCardGrid.vue'
import ArticleList from '@/components/sections/ArticleList.vue'
import ContributeBand from '@/components/sections/ContributeBand.vue'
import { useLocale } from '@/composables/useLocale.js'
import { absoluteUrl, useSeo } from '@/composables/useSeo.js'
import { articles } from '@/content/articles/index.js'

const { t } = useI18n()
const { locale, localePath } = useLocale()

useSeo({
  title: computed(() => t('meta.home.title')),
  description: computed(() => t('meta.home.desc')),
  path: '/',
  jsonLd: computed(() => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: absoluteUrl(locale.value, '/'),
    description: t('meta.home.desc'),
    inLanguage: locale.value,
  })),
})
</script>

<template>
  <DefaultLayout>
    <HeroSection
      :eyebrow="t('hero.eyebrow')"
      :title="t('hero.title')"
      :lead="t('hero.lead')"
      :cta-primary="{ label: t('hero.ctaPrimary'), to: localePath('/qr-code') }"
      :cta-secondary="{ label: t('hero.ctaSecondary'), to: localePath('/bai-viet') }"
      image="/images/hero.jpg"
    />
    <ToolCardGrid />
    <ArticleList
      :articles="articles"
      :limit="3"
      :eyebrow="t('home.articles.eyebrow')"
      :title="t('home.articles.title')"
      :lead="t('home.articles.lead')"
    />
    <ContributeBand />
  </DefaultLayout>
</template>
