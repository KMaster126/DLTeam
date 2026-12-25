import { createI18n } from 'vue-i18n'
import { messages, DEFAULT_LOCALE } from './index.js'

// Một instance dùng chung cho main.js và useLocale (không đặt trong index.js để giữ index.js thuần dữ liệu).
export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: 'en',
  messages,
})

export default i18n
