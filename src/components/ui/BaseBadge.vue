<script setup>
import { computed } from 'vue'

const props = defineProps({
  tone: {
    type: String,
    default: 'neutral',
    validator: (value) => ['neutral', 'primary', 'success', 'warning'].includes(value),
  },
})

const toneClasses = computed(() => ({
  neutral: 'bg-gray-100 text-gray-700',
  primary: 'bg-[var(--dt-color-primary)]/10 text-[var(--dt-color-primary-hover)]',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
}[props.tone]))
</script>

<template>
  <span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold" :class="toneClasses">
    <slot />
  </span>
</template>
