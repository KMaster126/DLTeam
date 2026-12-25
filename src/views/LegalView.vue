<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import NarrowLayout from '@/layouts/NarrowLayout.vue'
import { useLocale } from '@/composables/useLocale.js'
import { useSeo } from '@/composables/useSeo.js'

defineProps({
  doc: {
    type: Object,
    required: true,
  },
})

const route = useRoute()
const { t } = useI18n()
const { locale } = useLocale()

const metaKey = computed(() => (route.name === 'legal-privacy' ? 'privacy' : 'terms'))
const path = computed(() => (metaKey.value === 'privacy' ? '/chinhsach' : '/dieukhoan'))

useSeo({
  title: computed(() => t(`meta.legal.${metaKey.value}.title`)),
  description: computed(() => t(`meta.legal.${metaKey.value}.desc`)),
  path,
})

function paragraphsOf(section) {
  const raw = section.paragraphs[locale.value] || ''
  return String(raw)
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
}
</script>

<template>
  <NarrowLayout>
    <p class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
      {{ t('legal.draftNote') }}
    </p>
    <h1 class="mt-6 text-3xl font-bold tracking-tight text-gray-900">{{ doc.title[locale] }}</h1>
    <p class="mt-2 text-sm text-gray-500">{{ t('legal.updated', { date: doc.updated }) }}</p>
    <section v-for="(section, index) in doc.sections" :key="index" class="mt-8">
      <h2 class="text-xl font-semibold text-gray-900">{{ section.heading[locale] }}</h2>
      <p
        v-for="(paragraph, pIndex) in paragraphsOf(section)"
        :key="pIndex"
        class="mt-3 leading-relaxed text-gray-700"
      >
        {{ paragraph }}
      </p>
    </section>
  </NarrowLayout>
</template>
