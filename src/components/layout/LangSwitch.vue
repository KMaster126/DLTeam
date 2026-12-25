<script setup>
import { useLocale } from '@/composables/useLocale.js'

const { locale, switchLocalePath } = useLocale()
</script>

<template>
  <div class="flex items-center text-sm font-medium">
    <RouterLink
      v-if="locale === 'vi'"
      :to="switchLocalePath()"
      hreflang="en"
      lang="en"
      class="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 transition hover:bg-gray-100"
    >EN</RouterLink>
    <RouterLink
      v-if="locale === 'en'"
      :to="switchLocalePath()"
      hreflang="vi"
      lang="vi"
      class="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 transition hover:bg-gray-100"
    >VI</RouterLink>
  </div>
</template>
