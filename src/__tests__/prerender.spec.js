import { describe, it, expect } from 'vitest'
import { render } from '../entry-server.js'

// Prerender: mỗi URL phải trả HTML có nội dung thật + head riêng (title, canonical, hreflang).
describe('prerender (SSR) S10+', () => {
  it('trang QR tiếng Việt có h1, title, canonical và hreflang trong HTML', async () => {
    const page = await render('/vi/qr-code')
    expect(page.lang).toBe('vi')
    expect(page.html).toContain('<h1')
    expect(page.html).toContain('Tạo QR - Code Miễn Phí')
    expect(page.head).toContain('<title>Tạo QR - Code Miễn Phí</title>')
    expect(page.head).toContain('rel="canonical" href="https://dlteam.io.vn/vi/qr-code"')
    expect(page.head).toMatch(/hreflang="en" href="https:\/\/dlteam\.io\.vn\/en\/qr-code"/)
    expect(page.head).toContain('application/ld+json')
  })

  it('trang chủ tiếng Anh dùng nội dung và lang tiếng Anh', async () => {
    const page = await render('/en/')
    expect(page.lang).toBe('en')
    expect(page.head).toContain('<title>DLTeam – Tools and science-technology knowledge</title>')
    expect(page.html).toContain('Open tools and practical knowledge')
  })

  it('bài viết có nội dung thân bài trong HTML (không cần chạy JS)', async () => {
    const page = await render('/vi/bai-viet/gioi-thieu-dlteam')
    expect(page.html).toContain('<h1')
    expect(page.html.length).toBeGreaterThan(3000)
    expect(page.head).toContain('application/ld+json')
  })

  it('URL không tồn tại: có h1 404, noindex, không phát canonical', async () => {
    const page = await render('/vi/khong-ton-tai')
    expect(page.html).toContain('Không tìm thấy trang')
    expect(page.head).toContain('name="robots" content="noindex"')
    expect(page.head).not.toContain('rel="canonical"')
  })
})
