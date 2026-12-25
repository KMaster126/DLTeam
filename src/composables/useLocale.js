import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { i18n } from '@/i18n/instance.js'
import siteConfig from '@/config/site.config.js'

export const LOCALE_RE = /^(vi|en)$/

export function useLocale() {
  const route = useRoute()

  const locale = computed(() => {
    const param = route.params.locale
    return typeof param === 'string' && LOCALE_RE.test(param)
      ? param
      : siteConfig.defaultLocale
  })

  function localePath(path = '/') {
    const clean = String(path).replace(/^\/+/, '')
    return `/${locale.value}/${clean}`
  }

  function switchLocalePath() {
    const other = locale.value === 'vi' ? 'en' : 'vi'
    const fullPath = route.fullPath || '/'
    const switched = fullPath.replace(/^\/(vi|en)(?=\/|\?|#|$)/, `/${other}`)
    return switched === fullPath ? `/${other}/` : switched
  }

  watch(
    locale,
    (value) => {
      i18n.global.locale.value = value
      if (typeof document !== 'undefined') {
        document.documentElement.lang = value
      }
    },
    { immediate: true },
  )

  return { locale, localePath, switchLocalePath }
}
