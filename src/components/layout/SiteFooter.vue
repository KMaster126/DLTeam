<script setup>
import { useI18n } from 'vue-i18n'
import siteConfig from '@/config/site.config.js'
import { useNav } from '@/composables/useNav.js'
import { useLocale } from '@/composables/useLocale.js'
import BrandLogo from '@/components/layout/BrandLogo.vue'
import BackToTop from '@/components/layout/BackToTop.vue'

const { t } = useI18n()
const { footer } = useNav()
const { localePath } = useLocale()
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="bg-gray-100">
    <div class="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:pt-16">
      <div class="absolute end-4 top-4 sm:end-6 sm:top-6 lg:end-8 lg:top-8">
        <BackToTop />
      </div>

      <div class="lg:flex lg:items-end lg:justify-between">
        <div>
          <div class="flex justify-center lg:justify-start">
            <BrandLogo />
          </div>
          <p class="mx-auto mt-6 max-w-md text-center leading-relaxed text-gray-500 lg:text-left">
            {{ t('footer.describe') }}
          </p>
          <p class="mt-2 text-center text-xs text-gray-400 lg:text-left">{{ siteConfig.name }}</p>
        </div>

        <ul class="mt-12 flex flex-wrap justify-center gap-6 md:gap-8 lg:mt-0 lg:justify-end lg:gap-12">
          <li v-for="item in footer" :key="item.key">
            <RouterLink class="text-gray-700 transition hover:text-gray-700/75" :to="localePath(item.to)">
              {{ t(item.key) }}
            </RouterLink>
          </li>
        </ul>
      </div>

      <p class="mt-12 text-center text-sm text-gray-500 lg:text-right">
        {{ t('footer.copyright', [currentYear]) }}
      </p>
    </div>
  </footer>
</template>
