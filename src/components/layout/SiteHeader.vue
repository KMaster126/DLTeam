<script setup>
import BrandLogo from '@/components/layout/BrandLogo.vue'
import NavDesktop from '@/components/layout/NavDesktop.vue'
import NavMobile from '@/components/layout/NavMobile.vue'
import LangSwitch from '@/components/layout/LangSwitch.vue'
</script>

<template>
  <header class="sticky top-0 z-30 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
    <div class="relative mx-auto flex max-w-screen-xl flex-wrap items-center justify-between gap-3 p-4">
      <BrandLogo />
      <div class="flex items-center gap-2 md:gap-4">
        <NavDesktop />
        <LangSwitch />
        <NavMobile />
      </div>
    </div>
  </header>
</template>
