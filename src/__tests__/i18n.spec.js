import { describe, it, expect } from 'vitest'
import vi from '../i18n/locales/vi.json'
import en from '../i18n/locales/en.json'

// Làm phẳng object lồng nhau thành map { 'a.b.c': value } để test chịu được
// cấu trúc JSON lồng nhau sau khi chuyển sang src/i18n/locales/ ở bước S3.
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

describe('i18n locales', () => {
  it('vi và en có cùng tập key', () => {
    const viKeys = Object.keys(viFlat).sort()
    const enKeys = Object.keys(enFlat).sort()
    expect(viKeys).toEqual(enKeys)
  })

  it('không có giá trị rỗng và mọi giá trị là string', () => {
    for (const [locale, flat] of [['vi', viFlat], ['en', enFlat]]) {
      for (const [key, value] of Object.entries(flat)) {
        expect(typeof value, `${locale}.${key} phải là string`).toBe('string')
        expect(value.trim().length, `${locale}.${key} không được rỗng`).toBeGreaterThan(0)
      }
    }
  })
})
