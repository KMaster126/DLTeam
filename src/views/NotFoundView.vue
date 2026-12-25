<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import siteConfig from '@/config/site.config.js'
import { useLocale } from '@/composables/useLocale.js'
import { useSeo } from '@/composables/useSeo.js'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const { t } = useI18n()
const route = useRoute()
const { localePath } = useLocale()

// URL sai: bỏ đoạn locale (nếu có) để có path chuẩn cho useSeo; noindex nên useSeo không phát canonical/hreflang. Không có locale thì về trang chủ.
const path = computed(() => {
  const stripped = route.params.locale ? route.path.replace(/^\/[^/]+/, '') : ''
  return stripped || '/'
})

useSeo({
  title: computed(() => t('meta.notFound.title')),
  description: computed(() => t('meta.notFound.desc')),
  path,
  noindex: true,
})
</script>

<template>
  <DefaultLayout>
    <section class="mx-auto max-w-2xl px-6 py-24 text-center">
      <p class="text-6xl font-extrabold text-[var(--dt-color-primary)]">404</p>
      <h1 class="mt-4 text-3xl font-bold text-gray-900">{{ t('notFound.title') }}</h1>
      <p class="mt-3 text-gray-600">{{ t('notFound.desc') }}</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <BaseButton as="a" :to="localePath('/')" variant="primary">{{ t('notFound.home') }}</BaseButton>
        <BaseButton
          v-if="siteConfig.email"
          as="a"
          :to="'mailto:' + siteConfig.email"
          variant="secondary"
        >{{ t('notFound.contact') }}</BaseButton>
      </div>
    </section>
  </DefaultLayout>
</template>
