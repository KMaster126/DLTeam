// Thêm bài mới: thêm một mục vào mảng `articles` bên dưới.
// `body` là chuỗi thuần, các đoạn cách nhau bằng một dòng trống (không dùng markdown parser).
export const articles = [
  {
    slug: 'gioi-thieu-dlteam',
    date: '2026-12-15',
    tags: ['qr'],
    title: {
      vi: 'Giới thiệu DLTeam',
      en: 'Introducing DLTeam',
    },
    summary: {
      vi: 'DLTeam tập hợp công cụ miễn phí và ghi chép kỹ thuật mở cho người làm công nghệ.',
      en: 'DLTeam brings together free tools and open technical notes for builders.',
    },
    body: {
      vi: `DLTeam là nơi tập hợp những công cụ nhỏ, dùng được ngay và không cần đăng ký. Chúng tôi bắt đầu với trình tạo mã QR, và sẽ bổ sung thêm công cụ tải xuống cùng kho tài liệu trong thời gian tới.

Điều chúng tôi quan tâm là sự đơn giản: mở trang, dùng được, không thu thập dữ liệu của bạn. Mọi xử lý hiện diễn ra ngay trên trình duyệt của bạn.

Bên cạnh công cụ, DLTeam ghi lại những ghi chú kỹ thuật và hướng dẫn ngắn trong mục bài viết. Nếu bạn có công cụ hay hoặc phát hiện lỗi, hãy gửi cho chúng tôi — DLTeam được xây cùng cộng đồng.`,
      en: `DLTeam is a collection of small, ready-to-use tools that need no sign-up. We started with a QR code generator and will add a download tool and a document library over time.

What matters to us is simplicity: open the page, use the tool, and keep your data private. Everything currently runs directly in your browser.

Alongside the tools, DLTeam publishes short technical notes and guides in the articles section. If you have a useful tool or spot a bug, send it our way — DLTeam is built with the community.`,
    },
  },
]

export default articles
