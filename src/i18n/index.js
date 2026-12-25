import vi from './locales/vi.json'
import en from './locales/en.json'
import siteConfig from '../config/site.config.js'

// Chuỗi bản dịch hiện nhắc tên thương hiệu cũ trong nội dung (meta title, mô tả...).
// Thay bằng site.config.name lúc nạp để tên thương hiệu vẫn chỉ có một nguồn sự thật (L6).
const BRAND = 'DLTeam'

function applyBrand(value) {
  if (typeof value === 'string') return value.replaceAll(BRAND, siteConfig.name)
  if (Array.isArray(value)) return value.map(applyBrand)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, applyBrand(item)]))
  }
  return value
}

export const messages = { vi: applyBrand(vi), en: applyBrand(en) }
export const DEFAULT_LOCALE = siteConfig.defaultLocale
export const LOCALES = [...siteConfig.locales]
