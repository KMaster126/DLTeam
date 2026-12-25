import './assets/main.css'
import App from './App.vue'
import router from './router'
import { createApp } from 'vue'
import { createHead } from '@vueuse/head'
import { i18n } from './i18n/instance.js'
import { LOCALES } from './i18n/index.js'

// Tránh nháy tiếng Việt khi vào thẳng /en/...: đặt locale theo đoạn đầu của pathname.
if (typeof window !== 'undefined') {
  const pathLocale = window.location.pathname.match(/^\/([^/]+)(?:\/|$)/)?.[1]
  if (LOCALES.includes(pathLocale)) {
    i18n.global.locale.value = pathLocale
    document.documentElement.lang = pathLocale
  }
}

const head = createHead()
// Luôn mount mới (không hydrate): HTML prerender chỉ để máy đọc/SEO thấy nội dung;
// trình duyệt thay bằng app sống. Cách này tránh được lỗi hydration mismatch của
// tour/hẹn giờ/giao diện theo màn hình, và không cần giữ HTML tĩnh khớp 100% với app.
const app = createApp(App)

app.use(router)
app.use(i18n)
app.use(head)

router.isReady().then(() => {
  app.mount('#app')
})
