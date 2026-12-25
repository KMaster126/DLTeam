<script setup>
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
})
</script>

<template>
  <div class="mx-auto max-w-2xl text-center">
    <p v-if="eyebrow" class="text-base font-semibold text-[var(--dt-color-primary)]">{{ eyebrow }}</p>
    <h2 class="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{{ title }}</h2>
    <p v-if="lead" class="mt-4 text-lg text-gray-600">{{ lead }}</p>
  </div>
</template>
