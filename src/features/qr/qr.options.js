// 14 loại nội dung QR — chuyển nguyên từ list_create_qr.
// S6 thay `name` bằng `labelKey`, `placeholder` bằng `placeholderKey`;
// giữ nguyên `type` và `icon` vì hành vi tạo QR phụ thuộc vào chúng.
export const qrTypes = [
  {
    labelKey: 'qr.type.url',
    placeholderKey: 'qr.ph.url',
    type: ['url'],
    icon: 'icon_url.png',
  },
  {
    labelKey: 'qr.type.text',
    placeholderKey: 'qr.ph.text',
    type: ['text'],
    icon: 'icon_text.png',
  },
  {
    labelKey: 'qr.type.email',
    placeholderKey: 'qr.ph.email',
    type: ['email'],
    icon: 'icon_email.webp',
  },
  {
    labelKey: 'qr.type.phone',
    placeholderKey: 'qr.ph.phone',
    type: ['phone'],
    icon: 'icon_phone.png',
  },
  {
    labelKey: 'qr.type.facebook',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_facebook.png',
  },
  {
    labelKey: 'qr.type.youtube',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_youtube.png',
  },
  {
    labelKey: 'qr.type.tiktok',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_tiktok.avif',
  },
  {
    labelKey: 'qr.type.instagram',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_instagram.webp',
  },
  {
    labelKey: 'qr.type.zalo',
    placeholderKey: 'qr.ph.social',
    type: ['phone'],
    icon: 'icon_zalo.webp',
  },
  {
    labelKey: 'qr.type.linkedin',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_linkedin.webp',
  },
  {
    labelKey: 'qr.type.spotify',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_spotify.png',
  },
  {
    labelKey: 'qr.type.x',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_x.png',
  },
  {
    labelKey: 'qr.type.discord',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_discord.png',
  },
  {
    labelKey: 'qr.type.telegram',
    placeholderKey: 'qr.ph.social',
    type: ['text'],
    icon: 'icon_telegram.png',
  },
]

export const qrStyles = [
  { id: 'square', labelKey: 'qr.style.square' },
  { id: 'dots', labelKey: 'qr.style.dots' },
  { id: 'rounded', labelKey: 'qr.style.rounded' },
  { id: 'classy', labelKey: 'qr.style.classy' },
  { id: 'classy-rounded', labelKey: 'qr.style.classyRounded' },
  { id: 'extra-rounded', labelKey: 'qr.style.extraRounded' },
]

export const qrLogoSources = [
  { value: 'false', labelKey: 'qr.logo.none' },
  { value: 'logo_media', labelKey: 'qr.logo.media' },
  { value: 'true', labelKey: 'qr.logo.upload' },
]

export const qrTabs = [
  { id: 'basic', labelKey: 'qr.tab.basic', panelId: 'coban', stepClass: 'step_coban_1' },
  { id: 'advanced', labelKey: 'qr.tab.advanced', panelId: 'nangcao', stepClass: 'step_coban_2' },
]

export default qrTypes
