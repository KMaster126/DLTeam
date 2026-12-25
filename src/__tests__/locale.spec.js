import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createHead } from '@vueuse/head'
import { routes } from '../router/routes.js'
import { i18n } from '../i18n/instance.js'
import { useLocale } from '../composables/useLocale.js'
import HomeView from '../views/HomeView.vue'
import ToolView from '../views/ToolView.vue'
import viMessages from '../i18n/locales/vi.json'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes,
  })
}

async function mountLocaleProbe(path) {
  const router = createTestRouter()
  await router.push(path)
  await router.isReady()
  const wrapper = mount(
    {
      setup() {
        return useLocale()
      },
      template: '<div />',
    },
    {
      global: {
        plugins: [router, i18n],
      },
    },
  )
  return { router, wrapper }
}

describe('useLocale S5', () => {
  it('localePath sinh đường dẫn có locale, không có //', async () => {
    const { wrapper } = await mountLocaleProbe('/vi/')
    expect(wrapper.vm.localePath('qr-code')).toBe('/vi/qr-code')
    expect(wrapper.vm.localePath('/qr-code')).toBe('/vi/qr-code')
    expect(wrapper.vm.localePath('/')).toBe('/vi/')
  })

  it('switchLocalePath thay đoạn locale đầu, giữ phần còn lại', async () => {
    const { wrapper } = await mountLocaleProbe('/en/qr-code')
    expect(wrapper.vm.locale).toBe('en')
    expect(wrapper.vm.switchLocalePath()).toBe('/vi/qr-code')
  })

  it('html lang và i18n locale đổi theo route', async () => {
    const { wrapper } = await mountLocaleProbe('/en/')
    expect(wrapper.vm.locale).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(i18n.global.locale.value).toBe('en')
    const next = await mountLocaleProbe('/vi/')
    expect(next.wrapper.vm.locale).toBe('vi')
    expect(document.documentElement.lang).toBe('vi')
    expect(i18n.global.locale.value).toBe('vi')
  })
})

describe('router S5', () => {
  it('/vi/qr-code resolve ra route tool với params locale, slug', () => {
    const router = createTestRouter()
    const resolved = router.resolve('/vi/qr-code')
    expect(resolved.name).toBe('tool')
    expect(resolved.params).toMatchObject({ locale: 'vi', slug: 'qr-code' })
  })

  it('/en/taixuong resolve ra route tool (kể cả tool soon)', () => {
    const router = createTestRouter()
    const resolved = router.resolve('/en/taixuong')
    expect(resolved.name).toBe('tool')
    expect(resolved.params).toMatchObject({ locale: 'en', slug: 'taixuong' })
  })

  it('/fr/qr-code không khớp route tool, rơi vào notFound', () => {
    const router = createTestRouter()
    const resolved = router.resolve('/fr/qr-code')
    expect(resolved.name).not.toBe('tool')
    expect(String(resolved.name)).toMatch(/notFound/)
  })

  it('/ redirect sang /vi', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()
    expect(router.currentRoute.value.path).toMatch(/^\/vi\/?$/)
    const router2 = createTestRouter()
    expect(router2.resolve('/vi').name).toBe('home')
  })

  it('đường cũ không locale redirect sang /vi/...', async () => {
    const router = createTestRouter()
    await router.push('/qr-code')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/vi/qr-code')
    for (const slug of ['taixuong', 'tailieu', 'dieukhoan', 'chinhsach']) {
      const r = createTestRouter()
      await r.push(`/${slug}`)
      await r.isReady()
      expect(r.currentRoute.value.path).toBe(`/vi/${slug}`)
    }
  })
})

describe('layout S5', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('HomeView ở /vi/ chỉ có 1 header và 1 footer', async () => {
    const router = createTestRouter()
    await router.push('/vi/')
    await router.isReady()
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, i18n, createHead()],
      },
    })
    await flushPromises()
    expect(wrapper.findAll('header')).toHaveLength(1)
    expect(wrapper.findAll('footer')).toHaveLength(1)
  })

  it('HomeView có đủ 4 khối hero/tools/articles/contribute kể cả khi email rỗng', async () => {
    const router = createTestRouter()
    await router.push('/vi/')
    await router.isReady()
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, i18n, createHead()],
      },
    })
    await flushPromises()
    const sections = wrapper.findAll('section')
    expect(sections).toHaveLength(4)
    expect(wrapper.find('#hero').exists()).toBe(true)
    expect(wrapper.find('#tools').exists()).toBe(true)
    expect(wrapper.find('#articles').exists()).toBe(true)
    expect(sections[3].text()).toContain(viMessages.home.contribute.title)
  })

  it('ToolView (route tool) chỉ có 1 header và 1 footer', async () => {
    const router = createTestRouter()
    await router.push('/vi/taixuong')
    await router.isReady()
    const wrapper = mount(ToolView, {
      props: { slug: 'taixuong' },
      global: {
        plugins: [router, i18n, createHead()],
      },
    })
    await flushPromises()
    expect(wrapper.findAll('header')).toHaveLength(1)
    expect(wrapper.findAll('footer')).toHaveLength(1)
  })
})
