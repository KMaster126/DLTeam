<script setup>
import { useI18n } from 'vue-i18n'
import SiteHeader from '@/components/layout/SiteHeader.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { useLocale } from '@/composables/useLocale.js'

defineProps({
  title: {
    type: String,
    default: '',
  },
})

const { t } = useI18n()
const { localePath } = useLocale()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <SiteHeader />
    <main class="flex-1">
      <div class="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <nav class="text-sm text-gray-500" :aria-label='t("common.breadcrumb")'>
          <RouterLink :to="localePath('/')" class="hover:text-[var(--dt-color-primary-hover)]">{{ t('nav.home') }}</RouterLink>
          <span class="mx-2">/</span>
          <span class="text-gray-700">{{ title }}</span>
        </nav>
        <h1 class="mt-4 text-3xl font-bold text-gray-900">{{ title }}</h1>
      </div>
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
