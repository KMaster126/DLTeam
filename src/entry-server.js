// Entry cho prerender (SSR): dựng app từ URL, trả về HTML của app + các thẻ head.
// Dùng bởi scripts/prerender.mjs; không chạy trong trình duyệt.
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createHead, renderHeadToString } from '@vueuse/head'
import App from './App.vue'
import { routes } from './router/routes.js'
import { i18n } from './i18n/instance.js'
import siteConfig from './config/site.config.js'

// App mới cho mỗi lần render (router riêng, head riêng). i18n dùng chung: đặt locale
// ngay trước mỗi lần render, và các lần render chạy tuần tự nên không dính nhau.
function createServerApp() {
  const router = createRouter({ history: createMemoryHistory(), routes })
  const head = createHead()
  const app = createSSRApp(App)
  app.use(router)
  app.use(i18n)
  app.use(head)
  return { app, router, head }
}

export async function render(url) {
  // Đặt locale theo URL trước khi render (giống main.js phía client).
  const pathLocale = String(url).match(/^\/([^/]+)(?:\/|$)/)?.[1]
  const locale = siteConfig.locales.includes(pathLocale) ? pathLocale : siteConfig.defaultLocale
  i18n.global.locale.value = locale

  const { app, router, head } = createServerApp()
  await router.push(url)
  await router.isReady()

  const appHtml = await renderToString(app)
  const { headTags } = await renderHeadToString(head)

  return {
    html: appHtml,
    head: headTags,
    lang: locale,
  }
}

export default render
