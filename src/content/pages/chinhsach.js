// Nội dung trang Chính sách bảo mật (S8) — bản nháp kỹ thuật, chưa được rà soát pháp lý.
// Mỗi mục: heading + paragraphs (các đoạn cách nhau bằng một dòng trống) cho cả 2 locale.
export const privacyDoc = {
  updated: '2026-12-15',
  title: {
    vi: 'Chính sách bảo mật',
    en: 'Privacy Policy',
  },
  sections: [
    {
      heading: {
        vi: 'Dữ liệu thu thập',
        en: 'Data we collect',
      },
      paragraphs: {
        vi: `DLTeam không có hệ thống đăng ký, không thu thập tên, email hay thông tin cá nhân của bạn. Nội dung bạn nhập vào công cụ QR được xử lý hoàn toàn trong trình duyệt và không rời khỏi máy bạn.

Chúng tôi không lưu bản sao mã QR, hình ảnh hay tệp bạn tải lên công cụ.`,
        en: `DLTeam has no sign-up system and does not collect your name, email or personal details. Anything you enter into the QR tool is processed entirely in your browser and never leaves your device.

We keep no copy of the QR codes, images or files you use with the tools.`,
      },
    },
    {
      heading: {
        vi: 'Cookie và localStorage',
        en: 'Cookies and localStorage',
      },
      paragraphs: {
        vi: `Trang không đặt cookie và không ghi dữ liệu vào localStorage hay sessionStorage. Lựa chọn ngôn ngữ được thể hiện bằng đường dẫn URL (/vi/... hoặc /en/...), không lưu trên trình duyệt.

Vì không có cookie nên không cần banner xin đồng ý.`,
        en: `This site sets no cookies and writes nothing to localStorage or sessionStorage. Your language choice lives in the URL (/vi/... or /en/...), not in browser storage.

Because there are no cookies, no consent banner is needed.`,
      },
    },
    {
      heading: {
        vi: 'Đo lường và phân tích',
        en: 'Analytics',
      },
      paragraphs: {
        vi: `DLTeam chưa bật công cụ đo lường hay phân tích nào (không Google Analytics, không pixel quảng cáo, không script theo dõi của bên thứ ba).

Khi nào bổ sung, chúng tôi sẽ chọn loại không dùng cookie, ghi rõ tại mục này và cập nhật ngày ở đầu trang.`,
        en: `DLTeam has not enabled any analytics or measurement tool (no Google Analytics, no ad pixels, no third-party tracking scripts).

If we add one later, we will choose a cookieless option, document it here and update the date at the top of this page.`,
      },
    },
    {
      heading: {
        vi: 'Nhật ký máy chủ',
        en: 'Server logs',
      },
      paragraphs: {
        vi: `Trang được phục vụ từ tệp tĩnh trên hạ tầng lưu trữ; nhà cung cấp hạ tầng có thể ghi nhật ký truy cập kỹ thuật (địa chỉ IP, thời điểm, đường dẫn, user-agent) như mọi máy chủ web. DLTeam không chủ động phân tích các nhật ký này và không dùng chúng để nhận dạng cá nhân.

Vì dữ liệu công cụ nằm trong trình duyệt, nội dung mã QR của bạn không xuất hiện trong nhật ký máy chủ.`,
        en: `This site is served as static files from a hosting provider, which may keep technical access logs (IP address, time, path, user-agent) like any web server. DLTeam does not actively analyse those logs or use them to identify individuals.

Because tool data stays in your browser, your QR content never appears in server logs.`,
      },
    },
    {
      heading: {
        vi: 'Quyền của bạn',
        en: 'Your rights',
      },
      paragraphs: {
        vi: `Vì DLTeam không thu thập dữ liệu cá nhân của bạn, không có hồ sơ nào để xem, sửa hay xoá. Bạn có thể xoá mọi dữ liệu cục bộ bất cứ lúc nào bằng cách xoá lịch sử trình duyệt hoặc đóng tab đang dùng công cụ.

Nếu sau này có tính năng cần lưu dữ liệu, bạn sẽ được thông báo trước và có cách yêu cầu xoá.`,
        en: `Because DLTeam holds no personal data about you, there is no profile to view, edit or delete. You can clear any local trace at any time by clearing browser history or closing the tool tab.

If a future feature ever needs to store data, you will be told in advance and given a way to request deletion.`,
      },
    },
    {
      heading: {
        vi: 'Liên hệ',
        en: 'Contact',
      },
      paragraphs: {
        vi: `Thắc mắc về quyền riêng tư xin gửi về địa chỉ email liên hệ của DLTeam. Địa chỉ này hiện chưa được công bố; khi có, nó sẽ hiển thị ở chân trang và mục này sẽ được cập nhật.

Chính sách này là bản nháp kỹ thuật, chưa được rà soát pháp lý; nội dung sẽ được xem lại trước khi chính thức áp dụng.`,
        en: `Privacy questions can be sent to DLTeam's contact email. The address has not been published yet; once available it will appear in the footer and this section will be updated.

This policy is a technical draft that has not been legally reviewed; it will be revisited before being formally adopted.`,
      },
    },
  ],
}

export default privacyDoc
