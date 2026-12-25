<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import siteConfig from '@/config/site.config.js'
import BaseButton from '@/components/ui/BaseButton.vue'

const { t } = useI18n()
const email = siteConfig.email

function mailto(subject) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`
}

const actions = computed(() => [
  { key: 'sendTool', label: t('home.contribute.sendTool'), variant: 'primary' },
  { key: 'reportBug', label: t('home.contribute.reportBug'), variant: 'secondary' },
  { key: 'feedback', label: t('home.contribute.feedback'), variant: 'secondary' },
])
</script>

<template>
  <section class="bg-gray-50 py-12 sm:py-16">
    <div class="mx-auto max-w-4xl px-6 text-center lg:px-8">
      <h2 class="text-3xl font-bold tracking-tight text-gray-900">{{ t('home.contribute.title') }}</h2>
      <p class="mt-3 text-lg text-gray-600">{{ t('home.contribute.lead') }}</p>
      <div v-if="email" class="mt-8 flex flex-wrap justify-center gap-3">
        <BaseButton
          v-for="action in actions"
          :key="action.key"
          as="a"
          :to="mailto(action.label)"
          :variant="action.variant"
        >
          {{ action.label }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>
