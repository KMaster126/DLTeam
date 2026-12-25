import { computed, toValue } from 'vue'
import { useI18n } from 'vue-i18n'
import { tools } from '@/config/tools.registry.js'
import { useLocale } from '@/composables/useLocale.js'
import { absoluteUrl, breadcrumbList, useSeo } from '@/composables/useSeo.js'

// useToolMeta(slug) — tra mục registry theo slug rồi đặt SEO cho trang công cụ.
// Nhận string hoặc ref/computed (ToolView truyền () => props.slug để đổi khi route đổi).
export function useToolMeta(slug) {
  const { t } = useI18n()
  const { locale } = useLocale()

  const tool = computed(() => tools.find((item) => item.slug === toValue(slug)) || null)

  const title = computed(() => {
    if (!tool.value) return t('meta.notFound.title')
    return t(tool.value.pageTitleKey || tool.value.titleKey)
  })

  const description = computed(() => {
    if (!tool.value) return t('meta.notFound.desc')
    return t(tool.value.pageDescKey || tool.value.descKey)
  })

  useSeo({
    title,
    description,
    path: computed(() => (tool.value ? `/${tool.value.slug}` : '/')),
    type: 'website',
    jsonLd: computed(() => {
      if (!tool.value) return null
      const url = absoluteUrl(locale.value, `/${tool.value.slug}`)
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: title.value,
          description: description.value,
          url,
          inLanguage: locale.value,
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Web',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        breadcrumbList([
          { name: t('nav.home'), url: absoluteUrl(locale.value, '/') },
          { name: title.value, url },
        ]),
      ]
    }),
  })

  return { tool, title, description }
}

export default useToolMeta
