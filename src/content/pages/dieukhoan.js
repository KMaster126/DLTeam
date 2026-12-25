// Nội dung trang Điều khoản sử dụng (S8) — bản nháp kỹ thuật, chưa được rà soát pháp lý.
// Mỗi mục: heading + paragraphs (các đoạn cách nhau bằng một dòng trống) cho cả 2 locale.
export const termsDoc = {
  updated: '2026-12-15',
  title: {
    vi: 'Điều khoản sử dụng',
    en: 'Terms of Service',
  },
  sections: [
    {
      heading: {
        vi: 'Phạm vi dịch vụ',
        en: 'Scope of service',
      },
      paragraphs: {
        vi: `DLTeam cung cấp các công cụ trực tuyến miễn phí, dùng được ngay trên trình duyệt và không yêu cầu tài khoản. Công cụ được cung cấp nguyên trạng, không kèm bảo đảm nào về độ chính xác, tính liên tục hay sự phù hợp với một mục đích cụ thể.

Bạn tự chịu trách nhiệm kiểm tra kết quả trước khi dùng vào việc quan trọng — ví dụ quét thử mã QR trước khi in hoặc đưa vào ấn phẩm.`,
        en: `DLTeam provides free online tools that run directly in your browser and need no account. The tools are provided as is, without warranties of accuracy, availability or fitness for a particular purpose.

You are responsible for verifying any output before relying on it — for example, test-scanning a QR code before printing or publishing it.`,
      },
    },
    {
      heading: {
        vi: 'Dữ liệu người dùng',
        en: 'User data',
      },
      paragraphs: {
        vi: `Dữ liệu bạn nhập vào công cụ (nội dung mã QR, màu sắc, kích thước, hình ảnh) được xử lý ngay trên trình duyệt của bạn và không được gửi tới máy chủ của DLTeam. Chúng tôi không lưu, không bán và không chia sẻ dữ liệu đó.

Nếu bạn chia sẻ một liên kết có tham số chứa dữ liệu, phần dữ liệu đó nằm trong URL và có thể xuất hiện trong lịch sử trình duyệt hoặc nhật ký của bên thứ ba.`,
        en: `The data you enter into a tool (QR content, colors, size, images) is processed in your browser and is never sent to DLTeam servers. We do not store, sell or share it.

If you share a link whose query string carries data, that data is part of the URL and may appear in browser history or third-party logs.`,
      },
    },
    {
      heading: {
        vi: 'Giới hạn trách nhiệm',
        en: 'Limitation of liability',
      },
      paragraphs: {
        vi: `DLTeam không chịu trách nhiệm cho bất kỳ thiệt hại trực tiếp hay gián tiếp nào phát sinh từ việc sử dụng hoặc không thể sử dụng công cụ, bao gồm mất dữ liệu, gián đoạn công việc hay thiệt hại do nội dung bạn tự tạo.

Trang và công cụ có thể tạm ngừng hoặc thay đổi bất cứ lúc nào để bảo trì hoặc nâng cấp mà không cần báo trước.`,
        en: `DLTeam is not liable for any direct or indirect damage arising from using or being unable to use the tools, including data loss, downtime or damage caused by content you create.

Pages and tools may change or pause at any time for maintenance or upgrades without prior notice.`,
      },
    },
    {
      heading: {
        vi: 'Thay đổi điều khoản',
        en: 'Changes to these terms',
      },
      paragraphs: {
        vi: `Điều khoản có thể được cập nhật khi DLTeam bổ sung công cụ hoặc thay đổi cách vận hành. Bản mới được đăng tại trang này, kèm ngày cập nhật ở đầu trang.

Việc bạn tiếp tục sử dụng công cụ sau khi điều khoản thay đổi được hiểu là bạn chấp nhận bản mới.`,
        en: `These terms may be updated as DLTeam adds tools or changes how the service runs. The current version is always published on this page with its update date at the top.

Continuing to use the tools after a change means you accept the updated terms.`,
      },
    },
    {
      heading: {
        vi: 'Liên hệ',
        en: 'Contact',
      },
      paragraphs: {
        vi: `Câu hỏi về điều khoản xin gửi về địa chỉ email liên hệ của DLTeam. Hiện địa chỉ này chưa được công bố; khi có, nó sẽ hiển thị ở chân trang và mục này sẽ được cập nhật.

Trong lúc chờ, bạn có thể gửi góp ý qua kênh liên hệ được nêu trong các bài viết giới thiệu của DLTeam.`,
        en: `Questions about these terms can be sent to DLTeam's contact email. The address has not been published yet; once available it will appear in the footer and this section will be updated.

In the meantime you can reach out through the contact channel mentioned in DLTeam's introductory articles.`,
      },
    },
  ],
}

export default termsDoc
