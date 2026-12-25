<script setup>
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useNav } from '@/composables/useNav.js'
import { useLocale } from '@/composables/useLocale.js'

const { t } = useI18n()
const { main } = useNav()
const { localePath } = useLocale()
const route = useRoute()

function isActive(to) {
  const target = localePath(to).replace(/\/$/, '') || '/'
  const current = route.path.replace(/\/$/, '') || '/'
  return current === target
}
</script>

<template>
  <nav class="hidden md:flex" :aria-label='t("common.mainNav")'>
    <ul class="flex items-center space-x-6 rtl:space-x-reverse">
      <li v-for="item in main" :key="item.key">
        <RouterLink
          :to="localePath(item.to)"
          class="inline-flex items-center gap-1.5 text-sm font-medium transition"
          :class="isActive(item.to) ? 'text-[var(--dt-color-primary-hover)]' : 'text-gray-700 hover:text-[var(--dt-color-primary-hover)]'"
        >
          {{ t(item.key) }}
          <span
            v-if="item.soon"
            class="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"
          >{{ t('tool.soon.badge') }}</span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
