<script setup>
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps({
  eyebrow: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    required: true,
  },
  lead: {
    type: String,
    default: '',
  },
  ctaPrimary: {
    type: Object,
    required: true,
  },
  ctaSecondary: {
    type: Object,
    default: null,
  },
  image: {
    type: String,
    required: true,
  },
  stats: {
    type: Array,
    default: null,
  },
})
</script>

<template>
  <section id="hero" class="mx-auto max-w-[85rem] px-4 pt-15 sm:px-6 lg:px-8">
    <div class="grid gap-4 md:grid-cols-2 md:items-center md:gap-8 xl:gap-20">
      <div>
        <h1 class="text-3xl font-bold text-gray-800 sm:text-4xl lg:text-6xl lg:leading-tight">
          <span v-if="eyebrow" class="mb-2 block text-base font-semibold uppercase tracking-wide text-[var(--dt-color-primary)]">
            {{ eyebrow }}
          </span>
          {{ title }}
        </h1>
        <p class="mt-3 text-lg text-gray-700">{{ lead }}</p>
        <div class="mt-7 grid w-full gap-3 sm:inline-flex">
          <BaseButton v-if="ctaPrimary" as="a" :to="ctaPrimary.to" variant="primary">
            {{ ctaPrimary.label }}
          </BaseButton>
          <BaseButton v-if="ctaSecondary" as="a" :to="ctaSecondary.to" variant="secondary">
            {{ ctaSecondary.label }}
          </BaseButton>
        </div>
        <div v-if="stats" class="mt-6 grid grid-cols-2 gap-4">
          <div v-for="(stat, index) in stats" :key="index">
            <p class="text-2xl font-bold text-gray-900">{{ stat.value }}</p>
            <p class="text-sm text-gray-600">{{ stat.label }}</p>
          </div>
        </div>
      </div>
      <div class="relative md:ms-4">
        <img class="w-full rounded-md" :src="image" :alt="title">
      </div>
    </div>
  </section>
</template>
