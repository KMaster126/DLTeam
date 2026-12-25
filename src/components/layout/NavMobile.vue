<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useNav } from '@/composables/useNav.js'
import { useLocale } from '@/composables/useLocale.js'

const { t } = useI18n()
const { main } = useNav()
const { localePath } = useLocale()
const route = useRoute()
const open = ref(false)

watch(() => route.fullPath, () => { open.value = false })
</script>

<template>
  <div class="md:hidden">
    <button
      type="button"
      class="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200"
      aria-controls="site-nav"
      :aria-expanded="open"
      :aria-label='t("common.menu")'
      @click="open = !open"
    >
      <svg class="h-5 w-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 17 14">
        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M1 1h15M1 7h15M1 13h15" />
      </svg>
    </button>
    <div
      v-show="open"
      id="site-nav"
      class="absolute inset-x-0 top-full border-b border-gray-200 bg-white shadow-sm"
    >
      <ul class="flex flex-col gap-1 px-4 py-3">
        <li v-for="item in main" :key="item.key">
          <RouterLink
            :to="localePath(item.to)"
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100"
            @click="open = false"
          >
            {{ t(item.key) }}
            <span
              v-if="item.soon"
              class="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"
            >{{ t('tool.soon.badge') }}</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>
