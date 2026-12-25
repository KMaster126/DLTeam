import navConfig from '@/config/nav.config.js'
import { tools } from '@/config/tools.registry.js'

// Trả menu Header/Footer đã sắp theo order. Chưa áp localePath (S5).
export function useNav() {
  const toolItems = tools
    .filter((tool) => tool.status !== 'hidden')
    .map((tool) => ({
      key: 'nav.' + tool.id,
      to: '/' + tool.slug,
      order: tool.order,
      soon: tool.status === 'soon',
    }))

  const main = [...navConfig.main, ...toolItems].sort((a, b) => a.order - b.order)
  const footer = [...navConfig.footer].sort((a, b) => a.order - b.order)

  return { main, footer }
}
