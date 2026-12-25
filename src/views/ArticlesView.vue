<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ArticleList from '@/components/sections/ArticleList.vue'
import { useSeo } from '@/composables/useSeo.js'
import { articles } from '@/content/articles/index.js'

const { t } = useI18n()

useSeo({
  title: computed(() => t('meta.articles.title')),
  description: computed(() => t('meta.articles.desc')),
  path: '/bai-viet',
})
</script>

<template>
  <DefaultLayout>
    <div class="mx-auto max-w-7xl px-6 pt-12 sm:pt-16 lg:px-8">
      <SectionHeading
        :eyebrow="t('home.articles.eyebrow')"
        :title="t('home.articles.title')"
        :lead="t('home.articles.lead')"
      />
    </div>
    <ArticleList :articles="articles" :limit="articles.length" />
  </DefaultLayout>
</template>
