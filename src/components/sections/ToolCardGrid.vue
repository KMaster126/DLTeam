<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { tools as registryTools } from '@/config/tools.registry.js'
import { useLocale } from '@/composables/useLocale.js'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseCard from '@/components/ui/BaseCard.vue'

const props = defineProps({
  tools: {
    type: Array,
    default: null,
  },
})

const { t } = useI18n()
const { localePath } = useLocale()

const items = computed(() =>
  (props.tools || registryTools)
    .filter((tool) => tool.status !== 'hidden')
    .slice()
    .sort((a, b) => a.order - b.order),
)
</script>

<template>
  <section id="tools" class="bg-white py-12 sm:py-16">
    <div class="mx-auto max-w-7xl px-6 lg:px-8">
      <SectionHeading
        :eyebrow="t('home.tools.eyebrow')"
        :title="t('home.tools.title')"
        :lead="t('home.tools.lead')"
      />
      <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
        <RouterLink
          v-for="tool in items"
          :key="tool.id"
          :to="localePath('/' + tool.slug)"
          class="group block"
        >
          <BaseCard class="h-full transition group-hover:border-blue-300 group-hover:shadow-md">
            <div class="flex items-start gap-4">
              <div class="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[var(--dt-color-primary)] text-white">
                <AppIcon :name="tool.icon" class="size-6" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-base font-semibold text-gray-900">{{ t(tool.titleKey) }}</h3>
                  <BaseBadge v-if="tool.status === 'soon'" tone="warning">
                    {{ t('tool.soon.badge') }}
                  </BaseBadge>
                </div>
                <p class="mt-2 text-sm text-gray-600">{{ t(tool.descKey) }}</p>
              </div>
            </div>
          </BaseCard>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
