<script setup>
import { computed } from 'vue'

const props = defineProps({
  as: {
    type: String,
    default: 'button',
    validator: (value) => ['button', 'a'].includes(value),
  },
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'ghost'].includes(value),
  },
  to: {
    type: [String, Object],
    default: '',
  },
  type: {
    type: String,
    default: 'button',
  },
})

const variantClasses = computed(() => ({
  primary: 'bg-[var(--dt-color-primary)] text-white hover:bg-[var(--dt-color-primary-hover)]',
  secondary: 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50',
  ghost: 'text-[var(--dt-color-primary-hover)] hover:bg-blue-50',
}[props.variant]))

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition'

const isExternal = computed(
  () => typeof props.to === 'string' && /^(https?:|mailto:|tel:|#)/.test(props.to),
)
</script>

<template>
  <a
    v-if="as === 'a' && isExternal"
    :href="to"
    :class="[baseClasses, variantClasses]"
  >
    <slot />
  </a>
  <RouterLink
    v-else-if="as === 'a'"
    :to="to"
    :class="[baseClasses, variantClasses]"
  >
    <slot />
  </RouterLink>
  <button
    v-else
    :type="type"
    :class="[baseClasses, variantClasses]"
  >
    <slot />
  </button>
</template>
