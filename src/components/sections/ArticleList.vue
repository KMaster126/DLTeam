<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ArticleCard from '@/components/sections/ArticleCard.vue'

const props = defineProps({
  articles: {
    type: Array,
    default: () => [],
  },
  limit: {
    type: Number,
    default: 3,
  },
  eyebrow: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: '',
  },
  lead: {
    type: String,
    default: '',
  },
})

const { t } = useI18n()
const visible = computed(() =>
  props.limit > 0 ? props.articles.slice(0, props.limit) : props.articles,
)
</script>

<template>
  <section id="articles" class="py-12 sm:py-16">
    <div class="mx-auto max-w-7xl px-6 lg:px-8">
      <SectionHeading v-if="title" :eyebrow="eyebrow" :title="title" :lead="lead" />
      <div v-if="visible.length" class="mt-10 grid gap-6 md:grid-cols-3">
        <ArticleCard v-for="article in visible" :key="article.slug" :article="article" />
      </div>
      <p v-else class="mt-6 text-center text-gray-600">{{ t('articles.empty') }}</p>
    </div>
  </section>
</template>
