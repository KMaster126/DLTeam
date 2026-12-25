import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { routes } from '../router/routes.js'

// qrcode-vue3 xuất UMD/ESM lẫn nhau khiến vitest không lấy được default export;
// stub ở tầng module để QrPreview render được component giả có khai báo props.
vi.mock('qrcode-vue3', () => ({
  default: {
    name: 'QRCodeVue3',
    props: [
      'value',
      'width',
      'height',
      'dotsOptions',
      'backgroundOptions',
      'image',
      'download',
      'downloadButton',
      'fileExt',
      'downloadOptions',
    ],
    template: '<div class="qr-code-stub" />',
  },
}))
import viMessages from '../i18n/locales/vi.json'
import enMessages from '../i18n/locales/en.json'
import { i18n } from '../i18n/instance.js'
import { qrTypes, qrStyles } from '../features/qr/qr.options.js'
import { DOWNLOAD_NAME } from '../features/qr/qr.constants.js'
import QrTool from '../features/qr/QrTool.vue'
import QrPreview from '../features/qr/QrPreview.vue'
import QRCodeVue3 from 'qrcode-vue3'

function createQrRouter() {
  return createRouter({ history: createMemoryHistory(), routes })
}

async function mountQrTool(path = '/vi/qr-code') {
  const router = createQrRouter()
  await router.push(path)
  await router.isReady()
  const wrapper = mount(QrTool, {
    global: {
      plugins: [router, i18n],
      stubs: { QrPreview: true, QRCodeVue3: true, VOnboardingWrapper: true },
    },
  })
  await flushPromises()
  return { wrapper, router }
}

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

const keyExists = (flat, key) => typeof flat[key] === 'string' && flat[key].trim().length > 0
const viFlat = flatten(viMessages)
const enFlat = flatten(enMessages)

const EXPECTED_TYPES = [
  'qr.type.url',
  'qr.type.text',
  'qr.type.email',
  'qr.type.phone',
  'qr.type.facebook',
  'qr.type.youtube',
  'qr.type.tiktok',
  'qr.type.instagram',
  'qr.type.zalo',
  'qr.type.linkedin',
  'qr.type.spotify',
  'qr.type.x',
  'qr.type.discord',
  'qr.type.telegram',
]

const EXPECTED_STYLES = {
  square: 'qr.style.square',
  dots: 'qr.style.dots',
  rounded: 'qr.style.rounded',
  classy: 'qr.style.classy',
  'classy-rounded': 'qr.style.classyRounded',
  'extra-rounded': 'qr.style.extraRounded',
}

beforeEach(() => {
  i18n.global.locale.value = 'vi'
})

describe('qr S6', () => {
  it('qrTypes có 14 loại, đúng id và mọi key tồn tại trong 2 locale', () => {
    expect(qrTypes).toHaveLength(14)
    expect(qrTypes.map((type) => type.labelKey)).toEqual(EXPECTED_TYPES)
    for (const type of qrTypes) {
      expect(keyExists(viFlat, type.labelKey), `thiếu key ${type.labelKey} trong vi`).toBe(true)
      expect(keyExists(enFlat, type.labelKey), `thiếu key ${type.labelKey} trong en`).toBe(true)
      expect(keyExists(viFlat, type.placeholderKey), `thiếu key ${type.placeholderKey} trong vi`).toBe(true)
      expect(keyExists(enFlat, type.placeholderKey), `thiếu key ${type.placeholderKey} trong en`).toBe(true)
      expect(Array.isArray(type.type)).toBe(true)
      expect(type.icon).toBeTruthy()
    }
  })

  it('qrStyles có 6 mục đúng map id → labelKey', () => {
    expect(qrStyles).toHaveLength(6)
    expect(Object.fromEntries(qrStyles.map((style) => [style.id, style.labelKey]))).toEqual(EXPECTED_STYLES)
  })

  it('mount QrTool: hiện 14 thẻ loại và gõ input cập nhật data', async () => {
    const { wrapper } = await mountQrTool()
    expect(wrapper.findAll('.data-card')).toHaveLength(14)

    const input = wrapper.find('#qr-data')
    await input.setValue('https://dlteam.io.vn')
    const preview = wrapper.findComponent({ name: 'QrPreview' })
    expect(preview.props('value')).toBe('https://dlteam.io.vn')
  })

  it('mount QrTool: bấm tab Nâng cao thì panel nâng cao hiện, panel cơ bản ẩn', async () => {
    const { wrapper } = await mountQrTool()
    const advancedTab = wrapper.findAll('button[role="tab"]').find((btn) => btn.text() === viMessages.qr.tab.advanced)
    expect(advancedTab).toBeTruthy()

    // Không gọi isVisible() trước khi bấm: jsdom cache getComputedStyle của v-show.
    await advancedTab.trigger('click')
    expect(wrapper.find('#nangcao').isVisible()).toBe(true)
    expect(wrapper.find('#coban').isVisible()).toBe(false)
  })

  it('aria-controls của tab khớp id panel và aria-labelledby', async () => {
    const { wrapper } = await mountQrTool()
    const tabs = wrapper.findAll('button[role="tab"]')
    for (const tab of tabs) {
      const panelId = tab.attributes('aria-controls')
      const panel = wrapper.find(`#${panelId}`)
      expect(panel.exists()).toBe(true)
      expect(panel.attributes('aria-labelledby')).toBe(tab.attributes('id'))
    }
  })

  it('mount QrTool: đổi style/color/bg cập nhật props QrPreview và revision tăng', async () => {
    const { wrapper } = await mountQrTool()
    const preview = wrapper.findComponent({ name: 'QrPreview' })
    const initialRevision = preview.props('revision')

    await wrapper.find('#qr_style').setValue('dots')
    await wrapper.find('#qr_color').setValue('#ff0000')
    await wrapper.find('#bg_color').setValue('#eeeeee')

    expect(preview.props('dots')).toEqual({ type: 'dots', color: '#ff0000' })
    expect(preview.props('bg')).toEqual({ color: '#eeeeee' })
    expect(preview.props('revision')).toBeGreaterThan(initialRevision)
  })

  it('QrPreview truyền đúng tham số QRCodeVue3 với format svg', () => {
    const wrapper = mount(QrPreview, {
      props: {
        value: 'https://dlteam.io.vn',
        revision: 1,
        dots: { type: 'dots', color: '#4facfe' },
        bg: { color: '#ffffff' },
        image: '',
        size: 300,
        format: 'svg',
        downloadName: DOWNLOAD_NAME,
      },
      global: {
        plugins: [i18n],
      },
    })
    const qr = wrapper.findComponent(QRCodeVue3)
    expect(qr.exists()).toBe(true)
    const props = qr.props()
    expect(props.fileExt).toBe('svg')
    expect(props.value).toBe('https://dlteam.io.vn')
    expect(props.width).toBe(300)
    expect(props.height).toBe(300)
    expect(props.dotsOptions).toEqual({ type: 'dots', color: '#4facfe' })
    expect(props.backgroundOptions).toEqual({ color: '#ffffff' })
    expect(props.downloadOptions).toEqual({ name: 'dlteam-qr', extension: 'svg' })
    expect(props.image).toBe(false)
    expect(props.download).toBe(true)
  })

  it('mount QrTool với query: prefill data, style, color, bg, size, format và không ghi URL', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    const fullPath =
      '/vi/qr-code?data=https%3A%2F%2Fdlteam.io.vn%2Fabc&style=dots&color=%23ff0000&bg=%23eeeeee&size=500&format=svg'
    await router.push(fullPath)
    await router.isReady()

    const wrapper = mount(QrTool, {
      global: {
        plugins: [router, i18n],
        stubs: { QrPreview: true, QRCodeVue3: true, VOnboardingWrapper: true },
      },
    })
    await flushPromises()

    expect(wrapper.find('#qr-data').element.value).toBe('https://dlteam.io.vn/abc')
    const form = wrapper.findComponent({ name: 'QrForm' })
    expect(form.props('options')).toMatchObject({
      style: 'dots',
      color: '#ff0000',
      bg: '#eeeeee',
      size: 500,
      format: 'svg',
    })
    // Chỉ đọc query lúc mount, không điều hướng/ghi lại URL.
    expect(router.currentRoute.value.fullPath).toBe(fullPath)
  })

  it('mount QrTool: 2 VOnboardingWrapper (6 bước cơ bản, 8 bước nâng cao) và đủ class step trong DOM', async () => {
    // Stub khai báo props thật để đọc được steps, nhưng vẫn là component có template.
    const OnboardingStub = {
      name: 'VOnboardingWrapper',
      props: {
        steps: { type: Array, default: () => [] },
        options: { type: Object, default: () => ({}) },
      },
      template: '<div class="onboarding-wrapper-stub" />',
    }
    const router = createQrRouter()
    await router.push('/vi/qr-code')
    await router.isReady()

    const wrapper = mount(QrTool, {
      attachTo: document.body,
      global: {
        plugins: [router, i18n],
        stubs: { VOnboardingWrapper: OnboardingStub },
      },
    })
    await flushPromises()

    const wrappers = wrapper.findAllComponents({ name: 'VOnboardingWrapper' })
    expect(wrappers).toHaveLength(2)
    expect(wrappers[0].props('steps')).toHaveLength(6)
    expect(wrappers[1].props('steps')).toHaveLength(8)

    for (let i = 1; i <= 6; i += 1) {
      expect(document.querySelector(`.step_coban_${i}`), `thiếu .step_coban_${i}`).not.toBeNull()
    }
    for (let i = 1; i <= 7; i += 1) {
      expect(document.querySelector(`.step_nangcao_${i}`), `thiếu .step_nangcao_${i}`).not.toBeNull()
    }

    wrapper.unmount()
  })

  it('mount QrTool với query sai: bỏ giá trị lạ, kẹp size trong khoảng cho phép', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/vi/qr-code?style=khong-co&color=red&bg=%23fff&size=99999&format=exe')
    await router.isReady()

    const wrapper = mount(QrTool, {
      global: {
        plugins: [router, i18n],
        stubs: { QrPreview: true, QRCodeVue3: true, VOnboardingWrapper: true },
      },
    })
    await flushPromises()

    const form = wrapper.findComponent({ name: 'QrForm' })
    expect(form.props('options')).toMatchObject({
      style: 'square',
      color: '#000000',
      bg: '#ffffff',
      size: 1000,
      format: 'png',
    })
  })
})
