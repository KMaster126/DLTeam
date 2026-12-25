import { computed, toValue } from 'vue'
import { useHead } from '@vueuse/head'
import siteConfig from '@/config/site.config.js'
import { useLocale } from '@/composables/useLocale.js'

// Đường dẫn nội bộ có locale, không bao giờ có '//'.
export function localizedPath(locale, path = '/') {
  const clean = String(path == null ? '/' : path).replace(/^\/+/, '')
  return `/${locale}/${clean}`
}

// URL tuyệt đối cho canonical, hreflang và JSON-LD (bất biến §3.4: chỉ dùng site.config.baseUrl).
export function absoluteUrl(locale, path = '/') {
  return `${String(siteConfig.baseUrl).replace(/\/+$/, '')}${localizedPath(locale, path)}`
}

export function absoluteImage(image = siteConfig.ogImage) {
  const value = String(image || siteConfig.ogImage)
  if (/^https?:\/\//.test(value)) return value
  const base = String(siteConfig.baseUrl).replace(/\/+$/, '')
  return `${base}${value.startsWith('/') ? value : `/${value}`}`
}

export function breadcrumbList(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

// useSeo({ title, description, path, image, type, jsonLd })
// Các tham số (trừ type) nhận string hoặc computed/ref để đổi theo locale/route.
export function useSeo({
  title,
  description,
  path = '/',
  image = siteConfig.ogImage,
  type = 'website',
  jsonLd = null,
  noindex = false,
} = {}) {
  const { locale } = useLocale()

  useHead(
    computed(() => {
      const currentLocale = locale.value
      const currentPath = toValue(path) || '/'
      const resolvedTitle = toValue(title) || siteConfig.name
      const resolvedDescription = toValue(description) || ''
      const canonical = absoluteUrl(currentLocale, currentPath)
      const imageUrl = absoluteImage(toValue(image) || siteConfig.ogImage)
      const ld = toValue(jsonLd)
      const ldEntries = Array.isArray(ld) ? ld : ld ? [ld] : []
      const isNoindex = Boolean(toValue(noindex))

      return {
        title: resolvedTitle,
        meta: [
          { name: 'description', content: resolvedDescription },
          ...(isNoindex ? [{ name: 'robots', content: 'noindex' }] : []),
          { property: 'og:title', content: resolvedTitle },
          { property: 'og:description', content: resolvedDescription },
          { property: 'og:url', content: canonical },
          { property: 'og:type', content: toValue(type) || 'website' },
          { property: 'og:image', content: imageUrl },
          { property: 'og:site_name', content: siteConfig.name },
          { name: 'twitter:card', content: 'summary_large_image' },
        ],
        link: isNoindex
          ? []
          : [
              { rel: 'canonical', href: canonical },
              { rel: 'alternate', hreflang: 'vi', href: absoluteUrl('vi', currentPath) },
              { rel: 'alternate', hreflang: 'en', href: absoluteUrl('en', currentPath) },
              { rel: 'alternate', hreflang: 'x-default', href: absoluteUrl('vi', currentPath) },
            ],
        script: ldEntries.map((entry) => ({
          type: 'application/ld+json',
          textContent: JSON.stringify(entry),
        })),
      }
    }),
  )
}

export default useSeo
