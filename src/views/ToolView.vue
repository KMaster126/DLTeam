<script setup>
import { useI18n } from 'vue-i18n'
import ToolLayout from '@/layouts/ToolLayout.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import QrTool from '@/features/qr/QrTool.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import { useToolMeta } from '@/composables/useToolMeta.js'

const props = defineProps({
  slug: {
    type: String,
    required: true,
  },
})

const { t } = useI18n()
const { tool, title } = useToolMeta(() => props.slug)
</script>

<template>
  <NotFoundView v-if="!tool" />
  <ToolLayout v-else :title="title">
    <section v-if="tool.status === 'soon'" class="mx-auto max-w-3xl px-6 py-16 text-center">
      <div class="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-50 text-[var(--dt-color-primary)]">
        <AppIcon :name="tool.icon" class="size-8" />
      </div>
      <div class="mt-4 flex justify-center">
        <BaseBadge tone="warning">{{ t('tool.soon.badge') }}</BaseBadge>
      </div>
      <h2 class="mt-4 text-2xl font-semibold text-gray-900">{{ t('tool.soon.title') }}</h2>
      <p class="mt-2 text-gray-600">{{ t(tool.descKey) }}</p>
      <p class="mt-4 text-gray-600">{{ t('tool.soon.desc') }}</p>
    </section>

    <div v-else-if="tool.slug === 'qr-code'" class="pb-12">
      <QrTool />
    </div>
  </ToolLayout>
</template>
