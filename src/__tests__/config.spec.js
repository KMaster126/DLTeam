import { describe, it, expect } from 'vitest'
import vi from '../i18n/locales/vi.json'
import en from '../i18n/locales/en.json'
import navConfig from '../config/nav.config.js'
import { tools } from '../config/tools.registry.js'
import { qrTypes } from '../features/qr/qr.options.js'
import { useNav } from '../composables/useNav.js'

function flatten(obj, prefix = '') {
  const result = {}
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flatten(value, fullKey))
    } else {
      result[fullKey] = value
    }
  }
  return result
}

const viFlat = flatten(vi)
const enFlat = flatten(en)

const RESERVED_SLUGS = ['docs', 'dieukhoan', 'chinhsach', 'bai-viet', 'cong-cu']

describe('config S4', () => {
  it('mọi key i18n của nav, registry và qrTypes tồn tại trong cả vi và en', () => {
    const keys = [
      ...navConfig.main.map((item) => item.key),
      ...navConfig.footer.map((item) => item.key),
      ...tools.flatMap((tool) =>
        [tool.titleKey, tool.descKey, tool.pageTitleKey, tool.pageDescKey].filter(Boolean),
      ),
      ...qrTypes.map((type) => type.labelKey),
    ]
    for (const key of keys) {
      expect(viFlat[key], `thiếu key ${key} trong vi`).toBeTruthy()
      expect(enFlat[key], `thiếu key ${key} trong en`).toBeTruthy()
    }
  })

  it('id và slug trong registry không trùng; slug đúng định dạng', () => {
    const ids = tools.map((tool) => tool.id)
    const slugs = tools.map((tool) => tool.slug)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    }
  })

  it('slug không thuộc tập dành riêng', () => {
    for (const tool of tools) {
      expect(RESERVED_SLUGS).not.toContain(tool.slug)
    }
  })

  it('useNav().main sắp tăng dần theo order và có qr-code', () => {
    const { main } = useNav()
    const orders = main.map((item) => item.order)
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
    expect(main.some((item) => item.to === '/qr-code')).toBe(true)
  })

  it('useNav(): mục công cụ dùng key nav.<id>, thẻ công cụ vẫn dùng titleKey/descKey', () => {
    const { main } = useNav()
    const toolKeys = tools.filter((tool) => tool.status !== 'hidden').map((tool) => `nav.${tool.id}`)
    for (const key of toolKeys) {
      expect(main.some((item) => item.key === key)).toBe(true)
    }
    expect(main.map((item) => item.key)).toEqual(expect.arrayContaining(['nav.qr', 'nav.download', 'nav.docs']))
    for (const tool of tools) {
      expect(tool.titleKey.startsWith('tool.')).toBe(true)
      expect(tool.descKey.startsWith('tool.')).toBe(true)
    }
  })
})
