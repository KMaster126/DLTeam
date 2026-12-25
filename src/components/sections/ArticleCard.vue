<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale.js'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
  article: {
    type: Object,
    required: true,
  },
})

const { t } = useI18n()
const { locale, localePath } = useLocale()

const formattedDate = computed(() => {
  const localeTag = locale.value === 'en' ? 'en-US' : 'vi-VN'
  return new Intl.DateTimeFormat(localeTag, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${props.article.date}T00:00:00`))
})
</script>

<template>
  <BaseCard class="flex h-full flex-col">
    <p class="text-sm text-gray-500">{{ formattedDate }}</p>
    <h3 class="mt-2 text-lg font-semibold text-gray-900">{{ article.title[locale] }}</h3>
    <p class="mt-2 flex-1 text-sm text-gray-600">{{ article.summary[locale] }}</p>
    <div class="mt-4">
      <BaseButton as="a" :to="localePath('/bai-viet/' + article.slug)" variant="ghost">
        {{ t('articles.readMore') }}
      </BaseButton>
    </div>
  </BaseCard>
</template>
