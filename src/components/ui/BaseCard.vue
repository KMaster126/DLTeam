<script setup>
defineProps({
  as: {
    type: String,
    default: 'div',
  },
})
</script>

<template>
  <component :is="as" class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <slot />
  </component>
</template>
