<script setup>
import siteConfig from '@/config/site.config.js'
import { useLocale } from '@/composables/useLocale.js'

const { localePath } = useLocale()
</script>

<template>
  <RouterLink :to="localePath('/')" class="flex items-center space-x-2 rtl:space-x-reverse">
    <img :src="siteConfig.logo" class="h-8" :alt="siteConfig.name + ' Logo'">
    <span class="self-center whitespace-nowrap text-2xl font-bold text-[var(--dt-color-primary)] dark:text-white">{{ siteConfig.name }}</span>
  </RouterLink>
</template>
