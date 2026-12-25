// Danh sách công cụ — nguồn sinh menu công cụ và (S5) route công cụ.
// status chỉ nhận: 'live' | 'soon' | 'hidden'.
export const tools = [
  {
    id: 'qr',
    slug: 'qr-code',
    order: 10,
    status: 'live',
    category: 'tool',
    icon: 'qr',
    titleKey: 'tool.qr.title',
    descKey: 'tool.qr.desc',
    pageTitleKey: 'tool.qr.pageTitle',
    pageDescKey: 'tool.qr.pageDesc',
    inputs: [
      'data (string, bắt buộc)',
      'type (url|text|email|phone — kiểu ô nhập HTML)',
      'contentKind (một trong 14 loại ở qr.options.js)',
      'style (square|dots|rounded|classy|classy-rounded|extra-rounded)',
      'color (hex)',
      'bg (hex)',
      'logo (url, tuỳ chọn)',
      'size (200..1000)',
      'format (png|jpg|svg|pdf)',
    ],
  },
  {
    id: 'download',
    slug: 'taixuong',
    order: 20,
    status: 'soon',
    category: 'tool',
    icon: 'download',
    titleKey: 'tool.download.title',
    descKey: 'tool.download.desc',
  },
  {
    id: 'docs',
    slug: 'tailieu',
    order: 30,
    status: 'soon',
    category: 'tool',
    icon: 'docs',
    titleKey: 'tool.docs.title',
    descKey: 'tool.docs.desc',
  },
]

export default tools
