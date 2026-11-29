/**
 * The About tab's notices summary, parent FAQ, and PIN recovery copy
 * (CK-57; design §14.9).
 *
 * The FAQ covers install, update, backup, storage warnings, voices, and
 * offline behaviour. The recovery steps document PIN loss as
 * export → clear site data → reinstall → import → new PIN, with the data-loss
 * warning first. `ui-strings.ts` re-exports this table into `UI_STRINGS`.
 */

import type { BilingualText } from '../contract';
import { bi } from './bilingualPair';

export const noticesSummary = bi(
  'Third-party code licenses and asset credits are inventoried in the repository file THIRD-PARTY-NOTICES.md.',
  'Giấy phép mã bên thứ ba và ghi công tài nguyên được liệt kê trong tệp THIRD-PARTY-NOTICES.md.',
);
export const faqHeading = bi('Questions for parents', 'Hỏi đáp cho bố mẹ');

export const faqInstallQuestion = bi('How do I install the app?', 'Làm sao để cài ứng dụng?');
export const faqInstallAnswer = bi(
  'Android Chrome: use the install prompt or Menu → Add to Home screen. iPad Safari: Share → Add to Home Screen.',
  'Android Chrome: dùng lời nhắc cài đặt hoặc Menu → Thêm vào màn hình chính. iPad Safari: Chia sẻ → Thêm vào Màn hình chính.',
);
export const faqUpdateQuestion = bi('How do updates work?', 'Cập nhật hoạt động thế nào?');
export const faqUpdateAnswer = bi(
  'The app never updates during play. A new version waits in the Version section, and you confirm it here in About.',
  'Ứng dụng không bao giờ cập nhật giữa lúc chơi. Phiên bản mới chờ ở mục Phiên bản, và bạn xác nhận tại đây, trong mục Giới thiệu.',
);
export const faqBackupQuestion = bi('How do I back up progress?', 'Làm sao sao lưu tiến độ?');
export const faqBackupAnswer = bi(
  'Export a backup in the Storage & backup section and keep the file. Import it after clearing site data, changing browser, or changing origin.',
  'Xuất bản sao lưu ở mục Lưu trữ & sao lưu và giữ tệp lại. Nhập lại sau khi xóa dữ liệu trang, đổi trình duyệt hoặc đổi nguồn.',
);
export const faqStorageQuestion = bi(
  'What do the storage warnings mean?',
  'Cảnh báo lưu trữ nghĩa là gì?',
);
export const faqStorageAnswer = bi(
  'The browser may clear this app data or save less of it. The warnings tell you to export a backup, so progress is never lost.',
  'Trình duyệt có thể xóa dữ liệu ứng dụng hoặc lưu ít đi. Cảnh báo nhắc bạn xuất bản sao lưu để không bao giờ mất tiến độ.',
);
export const faqVoicesQuestion = bi('Why is a voice missing?', 'Vì sao thiếu một giọng đọc?');
export const faqVoicesAnswer = bi(
  'The device may not have that voice installed. Both languages stay on screen either way.',
  'Thiết bị có thể chưa cài giọng đó. Dù sao cả hai ngôn ngữ vẫn hiển thị trên màn hình.',
);
export const faqOfflineQuestion = bi(
  'Does it work without internet?',
  'Ứng dụng có chạy khi không có mạng không?',
);
export const faqOfflineAnswer = bi(
  'Yes. After the first load, the clubhouse and both games work offline.',
  'Có. Sau lần tải đầu tiên, nhà câu lạc bộ và cả hai trò chơi đều chạy ngoại tuyến.',
);

export const pinRecoveryHeading = bi('PIN recovery', 'Khôi phục mã PIN');
export const pinRecoveryWarning = bi(
  'There is no PIN reset. Clearing the site data deletes ALL progress — export a backup first.',
  'Không có cách đặt lại mã PIN. Xóa dữ liệu trang sẽ xóa TOÀN BỘ tiến độ — hãy xuất bản sao lưu trước.',
);
export const pinRecoveryStep1 = bi(
  'Export a backup in the Storage & backup section.',
  'Xuất bản sao lưu trong mục Lưu trữ & sao lưu.',
);
export const pinRecoveryStep2 = bi(
  'Clear the site data for this origin in the browser.',
  'Xóa dữ liệu trang của nguồn này trong trình duyệt.',
);
export const pinRecoveryStep3 = bi(
  'Reinstall the app and open it once.',
  'Cài lại ứng dụng và mở một lần.',
);
export const pinRecoveryStep4 = bi('Import the backup you exported.', 'Nhập bản sao lưu đã xuất.');
export const pinRecoveryStep5 = bi('Set a new PIN when asked.', 'Đặt mã PIN mới khi được hỏi.');

/** The notices/FAQ/recovery table, spread into the shared `UI_STRINGS`. */
export const HELP_STRINGS = {
  noticesSummary,
  faqHeading,
  faqInstallQuestion,
  faqInstallAnswer,
  faqUpdateQuestion,
  faqUpdateAnswer,
  faqBackupQuestion,
  faqBackupAnswer,
  faqStorageQuestion,
  faqStorageAnswer,
  faqVoicesQuestion,
  faqVoicesAnswer,
  faqOfflineQuestion,
  faqOfflineAnswer,
  pinRecoveryHeading,
  pinRecoveryWarning,
  pinRecoveryStep1,
  pinRecoveryStep2,
  pinRecoveryStep3,
  pinRecoveryStep4,
  pinRecoveryStep5,
} as const satisfies Record<string, BilingualText>;