/**
 * The privacy statement rendered in the About tab (CK-57; design §14.9).
 *
 * These five bilingual bullets are the on-screen form of the design statement:
 * no accounts or analytics, IndexedDB-local data, the Cloudflare host-log
 * boundary, the device/OS network-TTS caveat, and the on-screen-only
 * diagnostics rule. The design document remains the authoritative text; this
 * table is the app's rendering of it, not a second source.
 */

import type { BilingualText } from '../contract';
import { bi } from './bilingualPair';

export const privacyNoAccounts = bi(
  'No accounts and no analytics. The app makes no network calls of its own.',
  'Không có tài khoản và không phân tích dữ liệu. Ứng dụng không tự gọi mạng.',
);
export const privacyLocalData = bi(
  'Progress, settings, and the PIN stay in this browser as local data. Clearing the site data deletes them.',
  'Tiến độ, cài đặt và mã PIN chỉ nằm trong trình duyệt này. Xóa dữ liệu trang sẽ xóa chúng.',
);
export const privacyHostLogs = bi(
  'Cloudflare, the host, may keep standard request logs (IP address, browser, URL, time). The app never receives them.',
  'Cloudflare, nơi lưu trữ, có thể giữ nhật ký truy cập chuẩn (IP, trình duyệt, URL, thời gian). Ứng dụng không bao giờ nhận được chúng.',
);
export const privacyNetworkTts = bi(
  'Speech uses the device voices. A browser or operating system may speak over the network; that request comes from the platform, not this app.',
  'Giọng đọc dùng giọng của thiết bị. Trình duyệt hoặc hệ điều hành có thể đọc qua mạng; yêu cầu đó đến từ nền tảng, không phải ứng dụng này.',
);
export const privacyDiagnosticsStay = bi(
  'Diagnostics are shown only on this screen and are never sent anywhere.',
  'Thông tin chẩn đoán chỉ hiển thị trên màn hình này và không gửi đi đâu cả.',
);

/** The privacy table, spread into the shared `UI_STRINGS`. */
export const PRIVACY_STRINGS = {
  privacyNoAccounts,
  privacyLocalData,
  privacyHostLogs,
  privacyNetworkTts,
  privacyDiagnosticsStay,
} as const satisfies Record<string, BilingualText>;