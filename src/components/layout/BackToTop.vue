<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-1.5 rounded-full bg-[var(--dt-color-primary)] px-3 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-500"
    :aria-label='t("common.backToTop")'
    @click="scrollToTop"
  >
    <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" />
    </svg>
    <span>{{ t('common.backToTop') }}</span>
  </button>
</template>
