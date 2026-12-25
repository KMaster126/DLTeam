import { tools } from '@/config/tools.registry.js'
import siteConfig from '@/config/site.config.js'
import termsDoc from '@/content/pages/dieukhoan.js'
import privacyDoc from '@/content/pages/chinhsach.js'

const slugs = tools.map((tool) => tool.slug).join('|')

export const routes = [
  {
    path: '/',
    redirect: `/${siteConfig.defaultLocale}`,
  },
  ...['qr-code', 'taixuong', 'tailieu', 'dieukhoan', 'chinhsach'].map((slug) => ({
    path: `/${slug}`,
    redirect: `/${siteConfig.defaultLocale}/${slug}`,
  })),
  {
    path: '/:locale(vi|en)?/',
    strict: false,
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: `/:locale(vi|en)/:slug(${slugs})`,
    name: 'tool',
    props: true,
    component: () => import('@/views/ToolView.vue'),
  },
  {
    path: '/:locale(vi|en)/dieukhoan',
    name: 'legal-terms',
    props: { doc: termsDoc },
    component: () => import('@/views/LegalView.vue'),
  },
  {
    path: '/:locale(vi|en)/chinhsach',
    name: 'legal-privacy',
    props: { doc: privacyDoc },
    component: () => import('@/views/LegalView.vue'),
  },
  {
    path: '/:locale(vi|en)/bai-viet',
    name: 'articles',
    component: () => import('@/views/ArticlesView.vue'),
  },
  {
    path: '/:locale(vi|en)/bai-viet/:slug',
    name: 'article',
    props: true,
    component: () => import('@/views/ArticleView.vue'),
  },
  {
    path: '/:locale(vi|en)/:pathMatch(.+)',
    name: 'notFound',
    component: () => import('@/views/NotFoundView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'notFound-catchall',
    component: () => import('@/views/NotFoundView.vue'),
  },
]

export default routes
